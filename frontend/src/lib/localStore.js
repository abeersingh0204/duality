const STORE_KEY = "duality.local-demo.v1";
const SESSION_KEY = "duality.local-demo.session.v1";
const CHANGE_EVENT = "duality:local-store-change";
const CHANNEL_NAME = "duality-local-demo";
const PASSWORD_ITERATIONS = 120000;

const channel = typeof BroadcastChannel === "undefined"
  ? null
  : new BroadcastChannel(CHANNEL_NAME);

function emptyStore() {
  return { users: [], profiles: {}, dreams: {}, rooms: [] };
}

function readStore() {
  const rawStore = localStorage.getItem(STORE_KEY);
  if (!rawStore) return emptyStore();

  try {
    const store = JSON.parse(rawStore);
    if (
      !Array.isArray(store.users) ||
      !store.profiles ||
      !store.dreams ||
      !Array.isArray(store.rooms)
    ) {
      throw new Error("Stored demo data has an invalid format.");
    }
    return store;
  } catch (error) {
    throw new Error("Couldn't read local demo data.", { cause: error });
  }
}

function writeStore(store) {
  localStorage.setItem(STORE_KEY, JSON.stringify(store));
  window.dispatchEvent(new Event(CHANGE_EVENT));
  channel?.postMessage("updated");
}

function createId() {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  return Array.from(crypto.getRandomValues(new Uint8Array(16)))
    .map((value) => value.toString(16).padStart(2, "0"))
    .join("");
}

function randomHex(byteCount) {
  return Array.from(crypto.getRandomValues(new Uint8Array(byteCount)))
    .map((value) => value.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase();
}

function hexToBytes(value) {
  return new Uint8Array(value.match(/.{2}/g).map((part) => Number.parseInt(part, 16)));
}

async function hashPassword(password, salt) {
  if (!crypto.subtle) {
    throw new Error("Secure local sign-in is unavailable in this browser.");
  }

  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const hash = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: hexToBytes(salt),
      iterations: PASSWORD_ITERATIONS,
      hash: "SHA-256",
    },
    keyMaterial,
    256
  );
  return Array.from(new Uint8Array(hash))
    .map((value) => value.toString(16).padStart(2, "0"))
    .join("");
}

function sessionFor(user) {
  return {
    user: {
      id: user.id,
      email: user.email,
      user_metadata: { name: user.name },
    },
  };
}

export async function registerLocalAccount({ name, email, password }) {
  const normalizedEmail = email.trim().toLowerCase();
  if (!name.trim()) throw new Error("Please enter your name.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    throw new Error("Enter a valid email address.");
  }
  if (password.length < 6) throw new Error("Use a password with at least 6 characters.");

  const salt = randomHex(16);
  const passwordHash = await hashPassword(password, salt);
  const store = readStore();
  if (store.users.some((user) => user.email === normalizedEmail)) {
    throw new Error("An account with this email already exists. Try logging in instead.");
  }

  const user = {
    id: createId(),
    email: normalizedEmail,
    name: name.trim(),
    passwordSalt: salt,
    passwordHash,
    createdAt: new Date().toISOString(),
  };
  store.users.push(user);
  store.profiles[user.id] = {
    name: user.name,
    bio: "",
    interests: [],
    onboardingComplete: false,
  };
  store.dreams[user.id] = [];
  writeStore(store);
  sessionStorage.setItem(SESSION_KEY, user.id);
  return sessionFor(user);
}

export async function loginLocalAccount({ email, password }) {
  const normalizedEmail = email.trim().toLowerCase();
  const store = readStore();
  const user = store.users.find((item) => item.email === normalizedEmail);
  if (!user) throw new Error("The email or password is incorrect. Please try again.");

  const passwordHash = await hashPassword(password, user.passwordSalt);
  if (passwordHash !== user.passwordHash) {
    throw new Error("The email or password is incorrect. Please try again.");
  }

  sessionStorage.setItem(SESSION_KEY, user.id);
  return sessionFor(user);
}

export function getLocalSession() {
  const userId = sessionStorage.getItem(SESSION_KEY);
  if (!userId) return null;
  const user = readStore().users.find((item) => item.id === userId);
  return user ? sessionFor(user) : null;
}

export function logoutLocalAccount() {
  sessionStorage.removeItem(SESSION_KEY);
}

export function getLocalAccountData(userId) {
  const store = readStore();
  const user = store.users.find((item) => item.id === userId);
  if (!user) throw new Error("This local account is no longer available.");

  return {
    profile: {
      name: user.name,
      bio: "",
      interests: [],
      onboardingComplete: false,
      ...store.profiles[userId],
    },
    dreams: [...(store.dreams[userId] || [])].sort((a, b) => a.created_at.localeCompare(b.created_at)),
  };
}

export function saveLocalProfile(userId, values) {
  const store = readStore();
  const user = store.users.find((item) => item.id === userId);
  if (!user) throw new Error("The local profile could not be found.");
  const currentProfile = store.profiles[userId] || {
    name: user.name,
    bio: "",
    interests: [],
    onboardingComplete: false,
  };

  store.profiles[userId] = {
    ...currentProfile,
    name: values.name,
    bio: values.bio,
    interests: [...values.interests],
    onboardingComplete: true,
  };
  writeStore(store);
  return { ...store.profiles[userId] };
}

export function saveLocalDream(userId, dream) {
  const store = readStore();
  const dreams = store.dreams[userId] || [];
  const normalizedTitle = dream.title.trim().toLowerCase();
  if (!normalizedTitle) throw new Error("Dream title cannot be empty.");

  const duplicate = dreams.find(
    (item) => item.id !== dream.id && item.title.trim().toLowerCase() === normalizedTitle
  );
  if (duplicate) throw new Error("You already have a dream with this title.");

  let savedDream;
  if (dream.id) {
    const index = dreams.findIndex((item) => item.id === dream.id);
    if (index < 0) throw new Error("That dream could not be found. Refresh and try again.");
    savedDream = { ...dreams[index], title: dream.title.trim(), category: dream.category };
    dreams[index] = savedDream;
  } else {
    savedDream = {
      id: createId(),
      user_id: userId,
      title: dream.title.trim(),
      category: dream.category,
      created_at: new Date().toISOString(),
    };
    dreams.push(savedDream);
  }

  store.dreams[userId] = dreams;
  writeStore(store);
  return { ...savedDream };
}

export function reorderLocalDreams(userId, orderedIds) {
  const store = readStore();
  const currentDreams = store.dreams[userId] || [];
  const dreamsById = new Map(currentDreams.map((dream) => [dream.id, dream]));

  if (
    orderedIds.length !== currentDreams.length ||
    new Set(orderedIds).size !== currentDreams.length ||
    orderedIds.some((id) => !dreamsById.has(id))
  ) {
    throw new Error("The dream list changed. Refresh and try again.");
  }

  store.dreams[userId] = orderedIds.map((id) => dreamsById.get(id));
  writeStore(store);
  return [...store.dreams[userId]];
}

export function deleteLocalDream(userId, dreamId) {
  const store = readStore();
  const dreams = store.dreams[userId] || [];
  if (!dreams.some((dream) => dream.id === dreamId)) {
    throw new Error("That dream could not be found. Refresh and try again.");
  }
  store.dreams[userId] = dreams.filter((dream) => dream.id !== dreamId);
  writeStore(store);
}

function currentRoomData(store, room) {
  const members = room.members.map((member) => ({
    ...member,
    name: store.profiles[member.user_id]?.name ||
      store.users.find((user) => user.id === member.user_id)?.name ||
      "Dreamer",
  }));
  return { ...room, members };
}

function expireRoom(room) {
  if (
    ["waiting", "matched"].includes(room.status) &&
    Date.parse(room.expires_at) <= Date.now()
  ) {
    room.status = "expired";
    return true;
  }
  return false;
}

export function getMyLocalRoom(userId) {
  const store = readStore();
  const room = store.rooms
    .filter((item) => item.members.some((member) => member.user_id === userId))
    .sort((a, b) => b.created_at.localeCompare(a.created_at))[0];
  if (!room) return null;
  expireRoom(room);
  return currentRoomData(store, room);
}

export function getLocalDashboardStats(userId) {
  const store = readStore();
  const userRooms = store.rooms.filter((room) =>
    room.members.some((member) => member.user_id === userId)
  );
  const latestMatch = [...userRooms]
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .find((room) => room.status === "matched" && room.members.length === 2);

  if (!latestMatch) return { roomsJoined: userRooms.length, sharedDreams: 0 };

  const partnerId = latestMatch.members.find((member) => member.user_id !== userId)?.user_id;
  const ownTitles = new Set(
    (store.dreams[userId] || []).map((dream) => dream.title.trim().toLowerCase()).filter(Boolean)
  );
  const partnerTitles = new Set(
    (store.dreams[partnerId] || []).map((dream) => dream.title.trim().toLowerCase()).filter(Boolean)
  );
  const sharedDreams = [...ownTitles].filter((title) => partnerTitles.has(title)).length;

  return { roomsJoined: userRooms.length, sharedDreams };
}

export function getLocalRoomState(userId, roomId) {
  const store = readStore();
  const room = store.rooms.find((item) => item.id === roomId);
  if (!room || !room.members.some((member) => member.user_id === userId)) {
    throw new Error("You are not a member of this room.");
  }
  if (expireRoom(room)) writeStore(store);
  return currentRoomData(store, room);
}

export function createLocalRoom(userId) {
  const store = readStore();
  const dreamCount = (store.dreams[userId] || []).length;
  if (dreamCount < 5) throw new Error("Add at least 5 dreams before creating a room.");

  const hasActiveRoom = store.rooms.some((room) =>
    room.members.some((member) => member.user_id === userId) &&
    ["waiting", "matched"].includes(room.status) &&
    Date.parse(room.expires_at) > Date.now()
  );
  if (hasActiveRoom) throw new Error("Leave your current room before creating another.");

  let code;
  do {
    code = randomHex(5);
  } while (store.rooms.some((room) => room.code === code));

  const now = new Date();
  const room = {
    id: createId(),
    code,
    created_by: userId,
    status: "waiting",
    created_at: now.toISOString(),
    expires_at: new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString(),
    members: [{ user_id: userId, joined_at: now.toISOString() }],
  };
  store.rooms.push(room);
  writeStore(store);
  return currentRoomData(store, room);
}

export function joinLocalRoom(userId, code) {
  const store = readStore();
  const normalizedCode = code.trim().toUpperCase();
  if (!/^[0-9A-F]{10}$/.test(normalizedCode)) {
    throw new Error("Enter the 10-character code exactly as it was shared.");
  }

  const room = store.rooms.find((item) => item.code === normalizedCode);
  if (!room) throw new Error("No room was found with that code.");
  if (room.members.some((member) => member.user_id === userId)) {
    return currentRoomData(store, room);
  }
  if (room.created_by === userId) throw new Error("You cannot join your own room.");

  const hasActiveRoom = store.rooms.some((item) =>
    item.id !== room.id &&
    item.members.some((member) => member.user_id === userId) &&
    ["waiting", "matched"].includes(item.status) &&
    Date.parse(item.expires_at) > Date.now()
  );
  if (hasActiveRoom) throw new Error("Leave your current room before joining another.");

  if (expireRoom(room)) writeStore(store);
  if (room.status === "expired" || Date.parse(room.expires_at) <= Date.now()) {
    throw new Error("This room has expired.");
  }
  if (room.status !== "waiting") throw new Error("This room is no longer waiting for participants.");
  if (room.members.length >= 2) throw new Error("This room is full.");

  room.members.push({ user_id: userId, joined_at: new Date().toISOString() });
  room.status = "matched";
  writeStore(store);
  return currentRoomData(store, room);
}

export function leaveLocalRoom(userId, roomId) {
  const store = readStore();
  const roomIndex = store.rooms.findIndex((item) => item.id === roomId);
  if (roomIndex < 0) return null;

  const room = store.rooms[roomIndex];
  const memberIndex = room.members.findIndex((member) => member.user_id === userId);
  if (memberIndex < 0) throw new Error("You are not a member of this room.");
  room.members.splice(memberIndex, 1);

  if (room.members.length === 0) {
    store.rooms.splice(roomIndex, 1);
    writeStore(store);
    return null;
  }
  if (room.status === "matched") {
    room.created_by = room.members[0].user_id;
    room.status = Date.parse(room.expires_at) <= Date.now() ? "expired" : "waiting";
  }

  writeStore(store);
  return currentRoomData(store, room);
}

export function getLocalRoomMatch(userId, roomId) {
  const store = readStore();
  const room = store.rooms.find((item) => item.id === roomId);
  if (!room || !room.members.some((member) => member.user_id === userId)) {
    throw new Error("You are not a member of this room.");
  }
  if (expireRoom(room)) throw new Error("This room has expired.");
  if (room.status !== "matched") throw new Error("This room is not ready to match yet.");

  return {
    room_id: room.id,
    participants: room.members.map((member) => ({
      user_id: member.user_id,
      name: store.profiles[member.user_id]?.name || "Dreamer",
      dreams: (store.dreams[member.user_id] || []).map((dream) => ({ ...dream })),
    })),
  };
}

export function subscribeToLocalChanges(callback) {
  const handleStorage = (event) => {
    if (event.key === STORE_KEY) callback();
  };
  const handleLocalChange = () => callback();

  window.addEventListener("storage", handleStorage);
  window.addEventListener(CHANGE_EVENT, handleLocalChange);
  channel?.addEventListener("message", callback);

  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(CHANGE_EVENT, handleLocalChange);
    channel?.removeEventListener("message", callback);
  };
}
