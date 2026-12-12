import { initializeApp } from
"https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";

import {
  getAuth,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  setPersistence,
  browserSessionPersistence
} from
"https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";

import {
  getFirestore,
  collection,
  addDoc,
  deleteDoc,
  query,
  orderBy,
  onSnapshot,
  serverTimestamp,
  getDocs,
  doc,
  getDoc,
  setDoc,
  updateDoc
} from
"https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";

// ========================================
// 1. FIREBASE CONFIG
// ========================================

const firebaseConfig = {
  apiKey: "AIzaSyCBRano38BOgzbZVx_zNix7gQ-Grr59sqs",
  authDomain: "green-cf153.firebaseapp.com",
  projectId: "green-cf153",
  storageBucket: "green-cf153.firebasestorage.app",
  messagingSenderId: "142403965144",
  appId: "1:142403965144:web:bad3cf43057184671207ad"
};

const firebaseApp = initializeApp(firebaseConfig);
const auth = getAuth(firebaseApp);
const db = getFirestore(firebaseApp);

// Spark free tier safe limits inside single Firestore document (< 1MB)
const MAX_GALLERY_PHOTOS = 6;
const MAX_TOTAL_PHOTO_CHARS = 780000;
const DEFAULT_CROP = { x: 0, y: 0, scale: 1 };
const DEFAULT_OWNER_PASSCODE = "1234";
const DEFAULT_HOSTED_URL = "https://nativfx49.github.io/Green/";

// ========================================
// 2. BASE AUTHORIZED ACCOUNTS
// ========================================

const accounts = {
  nati: {
    email: "nati@green-cf153.firebaseapp.com",
    uid: "eMHRjFibBdbePruEm1AgDUP0GHv1",
    nickname: "Nati",
    username: "nati"
  },

  samri: {
    email: "samri@green-cf153.firebaseapp.com",
    uid: "w9IsZQitLOgXlr1Ispxa8IslizS2",
    nickname: "Samri",
    username: "samri"
  }
};

// ========================================
// 3. HTML ELEMENTS
// ========================================

const welcomePage = document.getElementById("welcomePage");
const loginPage = document.getElementById("loginPage");
const chatPage = document.getElementById("chatPage");

const continueButton = document.getElementById("continueButton");
const backButton = document.getElementById("backButton");

const loginForm = document.getElementById("loginForm");
const usernameInput = document.getElementById("username");
const passwordInput = document.getElementById("password");
const loginButton = document.getElementById("loginButton");
const loginError = document.getElementById("loginError");
const togglePassword = document.getElementById("togglePassword");

const logoutButton = document.getElementById("logoutButton");

// Chat list & thread
const chatListView = document.getElementById("chatListView");
const chatListContainer = document.getElementById("chatListContainer");
const chatThreadView = document.getElementById("chatThreadView");
const backToChatsButton = document.getElementById("backToChatsButton");
const threadHeaderProfile = document.getElementById("threadHeaderProfile");
const threadPeerAvatar = document.getElementById("threadPeerAvatar");
const threadPeerName = document.getElementById("threadPeerName");
const threadPeerStatus = document.getElementById("threadPeerStatus");

const messagesContainer = document.getElementById("messages");
const messageForm = document.getElementById("messageForm");
const messageInput = document.getElementById("messageInput");
const sendButton = document.getElementById("sendButton");
const chatError = document.getElementById("chatError");

// Navigation
const navChat = document.getElementById("navChat");
const navSearch = document.getElementById("navSearch");
const navProfile = document.getElementById("navProfile");
const navSettings = document.getElementById("navSettings");

const chatContent = document.getElementById("chatContent");
const searchContent = document.getElementById("searchContent");
const profileContent = document.getElementById("profileContent");
const settingsContent = document.getElementById("settingsContent");
const privateAreaContent = document.getElementById("privateAreaContent");
const ownerDashboardContent = document.getElementById("ownerDashboardContent");
const otherProfileContent = document.getElementById("otherProfileContent");

// Search
const userSearchInput = document.getElementById("userSearchInput");
const userResults = document.getElementById("userResults");
const searchStatus = document.getElementById("searchStatus");

// Own profile
const profileAvatar = document.getElementById("profileAvatar");
const profileNickname = document.getElementById("profileNickname");
const profileUsername = document.getElementById("profileUsername");
const profileBio = document.getElementById("profileBio");
const myPhotoGallery = document.getElementById("myPhotoGallery");

const editProfileButton = document.getElementById("editProfileButton");
const editProfileForm = document.getElementById("editProfileForm");
const editNickname = document.getElementById("editNickname");
const editBio = document.getElementById("editBio");
const cropStage = document.getElementById("cropStage");
const editPhotoPreview = document.getElementById("editPhotoPreview");
const cropZoomSlider = document.getElementById("cropZoomSlider");
const cropZoomValue = document.getElementById("cropZoomValue");
const resetCropButton = document.getElementById("resetCropButton");
const photoFileInput = document.getElementById("photoFileInput");
const editPhotoURL = document.getElementById("editPhotoURL");
const choosePhotoButton = document.getElementById("choosePhotoButton");
const removePhotoButton = document.getElementById("removePhotoButton");
const photoUploadStatus = document.getElementById("photoUploadStatus");
const editPhotosList = document.getElementById("editPhotosList");
const saveProfileButton = document.getElementById("saveProfileButton");
const cancelProfileButton = document.getElementById("cancelProfileButton");
const profileError = document.getElementById("profileError");

// Settings
const settingsAccountInfo = document.getElementById("settingsAccountInfo");
const settingsEditProfileBtn = document.getElementById("settingsEditProfileBtn");
const openPrivateAreaBtn = document.getElementById("openPrivateAreaBtn");
const openOwnerDashboardBtn = document.getElementById("openOwnerDashboardBtn");
const settingsLogoutBtn = document.getElementById("settingsLogoutBtn");

// Private Area
const backFromPrivateBtn = document.getElementById("backFromPrivateBtn");
const privateLockBox = document.getElementById("privateLockBox");
const privateLockTitle = document.getElementById("privateLockTitle");
const privateLockSubtitle = document.getElementById("privateLockSubtitle");
const privateVaultBox = document.getElementById("privateVaultBox");
const privatePinInput = document.getElementById("privatePinInput");
const privateLockError = document.getElementById("privateLockError");
const unlockPrivateBtn = document.getElementById("unlockPrivateBtn");
const resetPrivatePinBtn = document.getElementById("resetPrivatePinBtn");
const lockPrivateBtn = document.getElementById("lockPrivateBtn");
const changePrivatePinForm = document.getElementById("changePrivatePinForm");
const newPrivatePinInput = document.getElementById("newPrivatePinInput");
const privatePinChangeStatus = document.getElementById("privatePinChangeStatus");
const savePrivatePinBtn = document.getElementById("savePrivatePinBtn");
const privateNoteForm = document.getElementById("privateNoteForm");
const privateNoteTitle = document.getElementById("privateNoteTitle");
const privateNoteBody = document.getElementById("privateNoteBody");
const privateNoteStatus = document.getElementById("privateNoteStatus");
const savePrivateNoteBtn = document.getElementById("savePrivateNoteBtn");
const privateNotesList = document.getElementById("privateNotesList");

// Owner Dashboard
const backFromOwnerBtn = document.getElementById("backFromOwnerBtn");
const ownerGateBox = document.getElementById("ownerGateBox");
const ownerPanelBox = document.getElementById("ownerPanelBox");
const ownerPasscodeInput = document.getElementById("ownerPasscodeInput");
const ownerGateError = document.getElementById("ownerGateError");
const unlockOwnerBtn = document.getElementById("unlockOwnerBtn");
const lockOwnerBtn = document.getElementById("lockOwnerBtn");

const publicHostedUrlInput = document.getElementById("publicHostedUrlInput");
const generatedUserLinkInput = document.getElementById("generatedUserLinkInput");
const generateAccessLinkBtn = document.getElementById("generateAccessLinkBtn");
const copyAccessLinkBtn = document.getElementById("copyAccessLinkBtn");
const generatedLinkStatus = document.getElementById("generatedLinkStatus");

const changeOwnerPasscodeForm = document.getElementById("changeOwnerPasscodeForm");
const newOwnerPasscodeInput = document.getElementById("newOwnerPasscodeInput");
const ownerPasscodeStatus = document.getElementById("ownerPasscodeStatus");
const saveOwnerPasscodeBtn = document.getElementById("saveOwnerPasscodeBtn");

const registerManagedUserForm = document.getElementById("registerManagedUserForm");
const managedUsernameInput = document.getElementById("managedUsernameInput");
const managedNicknameInput = document.getElementById("managedNicknameInput");
const managedUidInput = document.getElementById("managedUidInput");
const managedEmailInput = document.getElementById("managedEmailInput");
const managedRoleSelect = document.getElementById("managedRoleSelect");
const managedStatusSelect = document.getElementById("managedStatusSelect");
const managedUserStatusText = document.getElementById("managedUserStatusText");
const saveManagedUserBtn = document.getElementById("saveManagedUserBtn");
const managedUsersList = document.getElementById("managedUsersList");

// Other profile
const otherProfileAvatar = document.getElementById("otherProfileAvatar");
const otherProfileNickname = document.getElementById("otherProfileNickname");
const otherProfileUsername = document.getElementById("otherProfileUsername");
const otherProfileBio = document.getElementById("otherProfileBio");
const otherPhotoGallery = document.getElementById("otherPhotoGallery");
const messageUserButton = document.getElementById("messageUserButton");
const backToSearchButton = document.getElementById("backToSearchButton");

// Fullscreen Photo Viewer
const photoViewerModal = document.getElementById("photoViewerModal");
const photoViewerBackdrop = document.getElementById("photoViewerBackdrop");
const photoViewerTitle = document.getElementById("photoViewerTitle");
const photoViewerImage = document.getElementById("photoViewerImage");
const downloadPhotoLink = document.getElementById("downloadPhotoLink");
const closePhotoViewerButton = document.getElementById("closePhotoViewerButton");

// ========================================
// 4. APP VARIABLES
// ========================================

let activeUser = null;
let unsubscribeMessages = null;
let loginInProgress = false;
let currentProfiles = [];
let managedUsersCache = [];
let selectedProfile = null;
let activeChatPeer = null;
let lastProfileReturnTarget = searchContent;
let draftGalleryPhotos = [];
let draftCrop = { ...DEFAULT_CROP };
let isDraggingCrop = false;
let dragStartPointer = { x: 0, y: 0 };
let dragStartCrop = { x: 0, y: 0 };
let privateVaultUnlocked = false;
let ownerDashboardUnlocked = false;
let myCurrentProfileData = {
  nickname: "",
  username: "",
  bio: "",
  photoURL: "",
  photos: [],
  avatarCrop: { ...DEFAULT_CROP },
  privatePinHash: ""
};

// ========================================
// 5. CRYPTO HELPER (SHA-256)
// ========================================

async function sha256Hex(plainText) {
  const encoder = new TextEncoder();
  const data = encoder.encode(String(plainText));
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

// ========================================
// 6. UNIQUE PER-PAIR CHAT ROOM ID
// ========================================

function getDirectChatId(uidA, uidB) {
  // Keep legacy nati-samri room only when both are the original nati & samri accounts
  const pair = [String(uidA || ""), String(uidB || "")].sort();
  const legacyPair = [accounts.nati.uid, accounts.samri.uid].sort();
  if (pair[0] === legacyPair[0] && pair[1] === legacyPair[1]) {
    return "nati-samri";
  }
  return `dm_${pair[0]}_${pair[1]}`;
}

function getPeerDisplayName(senderUid) {
  if (!senderUid) return "User";
  if (activeUser && senderUid === activeUser.uid) return "You";

  const fromProfile = currentProfiles.find((p) => p.uid === senderUid);
  if (fromProfile && fromProfile.nickname) return fromProfile.nickname;

  const fromManaged = managedUsersCache.find((u) => u.uid === senderUid);
  if (fromManaged && (fromManaged.nickname || fromManaged.username)) {
    return fromManaged.nickname || fromManaged.username;
  }

  const baseEntry = Object.entries(accounts).find(([, acc]) => acc.uid === senderUid);
  if (baseEntry) return baseEntry[1].nickname;

  return "User";
}

// ========================================
// 7. VIEWPORT & KEYBOARD HEIGHT SYNC
// ========================================

function syncViewportHeight() {
  const height = window.visualViewport
    ? window.visualViewport.height
    : window.innerHeight;

  document.documentElement.style.setProperty("--app-height", `${height}px`);

  if (
    messagesContainer &&
    !chatContent.classList.contains("hidden") &&
    !chatThreadView.classList.contains("hidden")
  ) {
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }
}

syncViewportHeight();
window.addEventListener("resize", syncViewportHeight);
if (window.visualViewport) {
  window.visualViewport.addEventListener("resize", syncViewportHeight);
  window.visualViewport.addEventListener("scroll", syncViewportHeight);
}

// ========================================
// 8. FULLSCREEN PHOTO VIEWER & DOWNLOAD
// ========================================

function openPhotoViewer(photoSrc, title = "Photo", fileName = "green-photo.jpg") {
  if (!isValidAvatarPhoto(photoSrc)) return;

  photoViewerTitle.textContent = title;
  photoViewerImage.src = photoSrc;
  downloadPhotoLink.href = photoSrc;
  downloadPhotoLink.download = fileName;

  photoViewerModal.classList.remove("hidden");
}

function closePhotoViewer() {
  photoViewerModal.classList.add("hidden");
  photoViewerImage.src = "";
}

closePhotoViewerButton.addEventListener("click", closePhotoViewer);
photoViewerBackdrop.addEventListener("click", closePhotoViewer);

profileAvatar.addEventListener("click", () => {
  if (isValidAvatarPhoto(myCurrentProfileData.photoURL)) {
    openPhotoViewer(
      myCurrentProfileData.photoURL,
      `${myCurrentProfileData.nickname || "My"} Profile Photo`,
      `${myCurrentProfileData.username || "green"}-profile.jpg`
    );
  }
});

otherProfileAvatar.addEventListener("click", () => {
  if (selectedProfile && isValidAvatarPhoto(selectedProfile.photoURL)) {
    openPhotoViewer(
      selectedProfile.photoURL,
      `${selectedProfile.nickname || "User"} Profile Photo`,
      `${selectedProfile.username || "user"}-profile.jpg`
    );
  }
});

// ========================================
// 9. PAGE NAVIGATION
// ========================================

function showPage(page) {
  welcomePage.classList.add("hidden");
  loginPage.classList.add("hidden");
  chatPage.classList.add("hidden");

  page.classList.remove("hidden");
  syncViewportHeight();
}

function showAppContent(content) {
  chatContent.classList.add("hidden");
  searchContent.classList.add("hidden");
  profileContent.classList.add("hidden");
  settingsContent.classList.add("hidden");
  privateAreaContent.classList.add("hidden");
  ownerDashboardContent.classList.add("hidden");
  otherProfileContent.classList.add("hidden");

  navChat.classList.remove("active");
  navSearch.classList.remove("active");
  navProfile.classList.remove("active");
  navSettings.classList.remove("active");

  content.classList.remove("hidden");

  if (content === chatContent) navChat.classList.add("active");
  if (content === searchContent) navSearch.classList.add("active");
  if (content === profileContent) navProfile.classList.add("active");
  if (
    content === settingsContent ||
    content === privateAreaContent ||
    content === ownerDashboardContent
  ) {
    navSettings.classList.add("active");
  }

  syncViewportHeight();
}

async function showChatsList() {
  showAppContent(chatContent);
  chatThreadView.classList.add("hidden");
  chatListView.classList.remove("hidden");
  activeChatPeer = null;

  if (unsubscribeMessages) {
    unsubscribeMessages();
    unsubscribeMessages = null;
  }

  await renderStartedChatsList();
}

function openConversationWithPeer(peerProfile) {
  if (!activeUser || !peerProfile) return;

  activeChatPeer = peerProfile;
  showAppContent(chatContent);
  chatListView.classList.add("hidden");
  chatThreadView.classList.remove("hidden");

  threadPeerName.textContent = peerProfile.nickname || "Private Conversation";
  threadPeerStatus.textContent = "@" + (peerProfile.username || "user") + " • Tap to view profile";
  renderAvatarContent(threadPeerAvatar, peerProfile);

  startChat();
}

// ========================================
// 10. WELCOME AND BACK
// ========================================

continueButton.addEventListener("click", () => {
  loginError.textContent = "";
  loginForm.reset();
  prefillUsernameFromUrlQuery();
  showPage(loginPage);
});

backButton.addEventListener("click", () => {
  loginError.textContent = "";
  showPage(welcomePage);
});

// ========================================
// 11. PASSWORD VISIBILITY
// ========================================

togglePassword.addEventListener("click", () => {
  const visible = passwordInput.type === "password";

  passwordInput.type = visible ? "text" : "password";
  togglePassword.textContent = visible ? "◎" : "◉";
});

// ========================================
// 12. LOGIN ERROR
// ========================================

function getLoginErrorMessage(error) {
  const code = error.code || "";

  switch (code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Username or password is incorrect.";

    case "auth/invalid-email":
      return "The hidden account email is invalid.";

    case "auth/operation-not-allowed":
      return "Email/Password sign-in is disabled in Firebase.";

    case "auth/unauthorized-domain":
      return "This website domain is not authorized in Firebase.";

    case "auth/network-request-failed":
      return "Internet connection failed.";

    case "auth/too-many-requests":
      return "Too many attempts. Try again later.";

    case "auth/user-disabled":
      return "This account has been disabled.";

    default:
      return "Login error: " + code +
        (error.message ? " — " + error.message : "");
  }
}

// ========================================
// 13. RESOLVE ACCOUNT BY USERNAME (BASE + REGISTERED USERS)
// ========================================

async function resolveAccountByUsername(rawUsername) {
  const normalized = (rawUsername || "")
    .trim()
    .toLowerCase()
    .replace(/^@+/, "");

  if (!normalized) return null;

  try {
    const unameDoc = await getDoc(doc(db, "usernames", normalized));
    if (unameDoc.exists()) {
      const idx = unameDoc.data();
      if (idx.uid) {
        const userDoc = await getDoc(doc(db, "users", idx.uid));
        if (userDoc.exists()) {
          const u = userDoc.data();
          if (u.status === "suspended" || u.status === "deleted") {
            throw new Error(u.status === "deleted" ? "Account is deleted." : "Account is suspended.");
          }
          if (u.uid && u.email) {
            return {
              username: normalized,
              uid: u.uid,
              email: u.email,
              nickname: u.nickname || normalized,
              role: u.role || "user",
              status: u.status || "active"
            };
          }
        }
        if (idx.email) {
          return {
            username: normalized,
            uid: idx.uid,
            email: idx.email,
            nickname: normalized,
            role: "user",
            status: "active"
          };
        }
      }
    }
  } catch (err) {
    if (err.message === "Account is suspended." || err.message === "Account is deleted.") {
      throw err;
    }
  }

  if (accounts[normalized]) {
    return {
      username: normalized,
      ...accounts[normalized],
      status: "active",
      role: normalized === "nati" ? "owner" : "user"
    };
  }

  return null;
}

async function resolveAccountByUid(uid) {
  if (!uid) return null;

  try {
    const userDoc = await getDoc(doc(db, "users", uid));
    if (userDoc.exists()) {
      const u = userDoc.data();
      if (u.status === "deleted") {
        return null;
      }
      if (u.uid && u.email) {
        return {
          username: (u.username || uid).toLowerCase(),
          uid: u.uid,
          email: u.email,
          nickname: u.nickname || u.username || "User",
          role: u.role || "user",
          status: u.status || "active"
        };
      }
    }
  } catch (_) {
    // Ignore fallback error
  }

  const baseEntry = Object.entries(accounts).find(([, acc]) => acc.uid === uid);
  if (baseEntry) {
    const [uname, acc] = baseEntry;
    return {
      username: uname,
      ...acc,
      role: uname === "nati" ? "owner" : "user",
      status: "active"
    };
  }

  return null;
}

function usernameFor(user) {
  if (!user) return "user";
  if (user.username) return String(user.username).toLowerCase();
  const entry = Object.entries(accounts).find(([, acc]) => acc.uid === user.uid);
  return entry ? entry[0] : "user";
}

// ========================================
// 14. LOGIN
// ========================================

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (loginInProgress) return;

  loginError.textContent = "";

  const username = usernameInput.value.trim().toLowerCase().replace(/^@+/, "");
  const password = passwordInput.value;

  if (!username || !password) {
    loginError.textContent = "Enter username and password.";
    return;
  }

  loginInProgress = true;
  loginButton.disabled = true;
  loginButton.textContent = "Signing in...";

  try {
    const selectedAccount = await resolveAccountByUsername(username);

    if (!selectedAccount) {
      loginError.textContent = "Username or password is incorrect.";
      return;
    }

    await setPersistence(auth, browserSessionPersistence);

    const result = await signInWithEmailAndPassword(
      auth,
      selectedAccount.email,
      password
    );

    if (result.user.uid !== selectedAccount.uid) {
      await signOut(auth);
      throw new Error("UID mismatch.");
    }

    activeUser = selectedAccount;

    loginError.textContent = "";
    showPage(chatPage);
    await showChatsList();

  } catch (error) {
    console.error("GREEN LOGIN ERROR:", error);
    if (error.message === "Account is suspended.") {
      loginError.textContent = "This account has been suspended.";
    } else if (error.message === "Account is deleted.") {
      loginError.textContent = "This account has been deleted.";
    } else {
      loginError.textContent = getLoginErrorMessage(error);
    }
    showPage(loginPage);

  } finally {
    loginInProgress = false;
    loginButton.disabled = false;

    loginButton.innerHTML =
      '<span>Login</span><span class="button-arrow">→</span>';
  }
});

// ========================================
// 15. STARTED CHATS ONLY
// ========================================

function getStartedChatsStorageKey() {
  return activeUser ? `green_started_chats_${activeUser.uid}` : "";
}

function getStartedPeerUids() {
  const key = getStartedChatsStorageKey();
  if (!key) return [];
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return [];
  }
}

function markChatStartedWithPeer(peerUid) {
  if (!activeUser || !peerUid || peerUid === activeUser.uid) return;
  const key = getStartedChatsStorageKey();
  const existing = getStartedPeerUids();
  if (!existing.includes(peerUid)) {
    existing.push(peerUid);
    localStorage.setItem(key, JSON.stringify(existing));
  }
}

function removePeerFromStartedChats(peerUid) {
  if (!activeUser || !peerUid) return;
  const key = getStartedChatsStorageKey();
  const filtered = getStartedPeerUids().filter((uid) => uid !== peerUid);
  localStorage.setItem(key, JSON.stringify(filtered));
}

async function fetchAuthorizedProfiles() {
  if (!activeUser) return [];

  const profilesSnapshot = await getDocs(collection(db, "profiles"));
  const loaded = [];

  profilesSnapshot.forEach((profileDoc) => {
    const data = profileDoc.data();
    loaded.push({
      uid: profileDoc.id,
      nickname: data.nickname || "GREEN User",
      username: (data.username || "").trim().toLowerCase(),
      bio: data.bio || "",
      photoURL: data.photoURL || "",
      photos: Array.isArray(data.photos) ? data.photos : [],
      avatarCrop: normalizeCrop(data.avatarCrop),
      privatePinHash: typeof data.privatePinHash === "string" ? data.privatePinHash : ""
    });
  });

  currentProfiles = loaded;
  return loaded;
}

async function renderStartedChatsList() {
  if (!activeUser) return;

  chatListContainer.innerHTML = "";

  const startedUids = getStartedPeerUids().filter((uid) => uid !== activeUser.uid);

  if (startedUids.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.innerHTML = `
      <div class="empty-icon">✉</div>
      <h3>No chats yet</h3>
      <p>Go to Search, enter a username, and tap Message to start a chat.</p>
    `;
    chatListContainer.appendChild(empty);
    return;
  }

  try {
    await fetchAuthorizedProfiles();
    await loadManagedUsersIntoCache();

    const peers = [];
    for (const peerUid of startedUids) {
      const fromManaged = managedUsersCache.find((u) => u.uid === peerUid);
      if (fromManaged && fromManaged.status === "deleted") {
        continue;
      }

      const fromProfile = currentProfiles.find((p) => p.uid === peerUid);
      if (fromProfile && (fromManaged || Object.values(accounts).some((a) => a.uid === peerUid))) {
        peers.push(fromProfile);
        continue;
      }

      if (fromManaged) {
        peers.push({
          uid: fromManaged.uid,
          nickname: fromManaged.nickname || fromManaged.username || "User",
          username: (fromManaged.username || "user").toLowerCase(),
          bio: "",
          photoURL: "",
          photos: [],
          avatarCrop: { ...DEFAULT_CROP }
        });
        continue;
      }

      const baseEntry = Object.entries(accounts).find(([, acc]) => acc.uid === peerUid);
      if (baseEntry) {
        const [uname, acc] = baseEntry;
        peers.push({
          uid: acc.uid,
          nickname: acc.nickname,
          username: uname,
          bio: "",
          photoURL: "",
          photos: [],
          avatarCrop: { ...DEFAULT_CROP }
        });
      }
    }

    if (peers.length === 0) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.innerHTML = `
        <div class="empty-icon">✉</div>
        <h3>No chats yet</h3>
        <p>Go to Search, enter a username, and tap Message to start a chat.</p>
      `;
      chatListContainer.appendChild(empty);
      return;
    }

    peers.forEach((peer) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "user-card";

      const avatar = createAvatar(peer, "user-avatar");

      const info = document.createElement("div");
      info.className = "user-card-info";

      const name = document.createElement("h3");
      name.textContent = peer.nickname;

      const sub = document.createElement("p");
      sub.textContent = `@${peer.username} • Tap to open chat`;

      info.appendChild(name);
      info.appendChild(sub);

      const arrow = document.createElement("span");
      arrow.className = "user-card-arrow";
      arrow.textContent = "→";

      card.appendChild(avatar);
      card.appendChild(info);
      card.appendChild(arrow);

      card.addEventListener("click", () => {
        openConversationWithPeer(peer);
      });

      chatListContainer.appendChild(card);
    });

  } catch (error) {
    console.error("CHAT LIST ERROR:", error);
    const err = document.createElement("p");
    err.className = "error-message";
    err.textContent = "Could not load chats: " + (error.code || error.message);
    chatListContainer.appendChild(err);
  }
}

backToChatsButton.addEventListener("click", async () => {
  await showChatsList();
});

threadHeaderProfile.addEventListener("click", () => {
  if (!activeChatPeer) return;
  openOtherProfile(activeChatPeer, chatContent);
});

function startChat() {
  if (!activeUser || !activeChatPeer) return;

  chatError.textContent = "";

  if (unsubscribeMessages) {
    unsubscribeMessages();
    unsubscribeMessages = null;
  }

  messagesContainer.innerHTML = "";

  const chatRoomId = getDirectChatId(activeUser.uid, activeChatPeer.uid);
  const messagesRef = collection(
    db,
    "chats",
    chatRoomId,
    "messages"
  );

  const messagesQuery = query(
    messagesRef,
    orderBy("createdAt", "asc")
  );

  unsubscribeMessages = onSnapshot(
    messagesQuery,

    (snapshot) => {
      messagesContainer.innerHTML = "";

      if (snapshot.empty) {
        const empty = document.createElement("div");
        empty.className = "empty-state";

        empty.innerHTML = `
          <div class="empty-icon">✦</div>
          <h3>Welcome to GREEN</h3>
          <p>Your private conversation with ${activeChatPeer.nickname || "this user"} starts here.</p>
        `;

        messagesContainer.appendChild(empty);
        return;
      }

      snapshot.forEach((messageDoc) => {
        displayMessage(messageDoc.data());
      });

      messagesContainer.scrollTop =
        messagesContainer.scrollHeight;
    },

    (error) => {
      console.error("GREEN CHAT ERROR:", error);
      chatError.textContent = "Chat error: " + error.code;
    }
  );
}

messageInput.addEventListener("focus", () => {
  setTimeout(() => {
    syncViewportHeight();
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }, 150);
});

// ========================================
// 16. DISPLAY MESSAGE
// ========================================

function displayMessage(message) {
  const messageElement = document.createElement("div");

  const isMine = message.senderUid === activeUser.uid;

  messageElement.className =
    isMine ? "message mine" : "message theirs";

  const senderElement = document.createElement("div");
  senderElement.className = "message-sender";

  senderElement.textContent = isMine
    ? "You"
    : getPeerDisplayName(message.senderUid);

  const textElement = document.createElement("div");
  textElement.className = "message-text";
  textElement.textContent = message.text || "";

  const timeElement = document.createElement("div");
  timeElement.className = "message-time";

  if (message.createdAt?.toDate) {
    timeElement.textContent =
      message.createdAt.toDate().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
      });
  } else {
    timeElement.textContent = "Sending...";
  }

  messageElement.appendChild(senderElement);
  messageElement.appendChild(textElement);
  messageElement.appendChild(timeElement);

  messagesContainer.appendChild(messageElement);
}

// ========================================
// 17. SEND MESSAGE
// ========================================

messageForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!activeUser || !activeChatPeer) return;

  const text = messageInput.value.trim();

  if (!text) return;

  sendButton.disabled = true;
  chatError.textContent = "";

  try {
    const chatRoomId = getDirectChatId(activeUser.uid, activeChatPeer.uid);
    await addDoc(
      collection(db, "chats", chatRoomId, "messages"),
      {
        senderUid: activeUser.uid,
        text: text,
        createdAt: serverTimestamp()
      }
    );

    messageInput.value = "";
    messageInput.focus();

  } catch (error) {
    console.error("MESSAGE SEND ERROR:", error);
    chatError.textContent = "Send error: " + error.code;

  } finally {
    sendButton.disabled = false;
  }
});

// ========================================
// 18. NAVIGATION BUTTONS
// ========================================

navChat.addEventListener("click", async () => {
  await showChatsList();
});

navSearch.addEventListener("click", async () => {
  showAppContent(searchContent);
  userSearchInput.value = "";
  userResults.innerHTML = "";
  searchStatus.textContent = "Type the exact username to search.";

  try {
    await fetchAuthorizedProfiles();
    await loadManagedUsersIntoCache();
  } catch (error) {
    console.error("PROFILE PRELOAD ERROR:", error);
    searchStatus.textContent =
      "Could not load profiles: " + (error.code || error.message);
  }
});

navProfile.addEventListener("click", async () => {
  showAppContent(profileContent);
  await loadMyProfile();
});

navSettings.addEventListener("click", () => {
  openSettingsPage();
});

// ========================================
// 19. EXACT USERNAME SEARCH ONLY
// ========================================

async function loadManagedUsersIntoCache() {
  if (!activeUser) return [];
  try {
    const snap = await getDocs(collection(db, "users"));
    const items = [];
    snap.forEach((d) => items.push({ id: d.id, ...d.data() }));
    managedUsersCache = items;
    return items;
  } catch (_) {
    return managedUsersCache;
  }
}

userSearchInput.addEventListener("input", async () => {
  if (!activeUser) return;

  const rawQuery = userSearchInput.value.trim().toLowerCase();
  const normalizedUsername = rawQuery.startsWith("@")
    ? rawQuery.slice(1).trim()
    : rawQuery;

  userResults.innerHTML = "";

  if (!normalizedUsername) {
    searchStatus.textContent = "Type the exact username to search.";
    return;
  }

  if (currentProfiles.length === 0) {
    try {
      await fetchAuthorizedProfiles();
    } catch (error) {
      searchStatus.textContent =
        "Search error: " + (error.code || error.message);
      return;
    }
  }

  const usersList = managedUsersCache.length > 0
    ? managedUsersCache
    : await loadManagedUsersIntoCache();

  const managedMatch = usersList.find(
    (u) =>
      u.uid !== activeUser.uid &&
      (u.username || "").toLowerCase() === normalizedUsername
  );

  if (managedMatch && managedMatch.status === "deleted") {
    searchStatus.textContent = "No user matches that exact username.";
    return;
  }

  let matchedUser = currentProfiles.find(
    (profile) =>
      profile.uid !== activeUser.uid &&
      (profile.username || "").toLowerCase() === normalizedUsername &&
      (!managedMatch || managedMatch.status !== "deleted")
  );

  if (!matchedUser && managedMatch) {
    matchedUser = {
      uid: managedMatch.uid,
      nickname: managedMatch.nickname || managedMatch.username,
      username: (managedMatch.username || "").toLowerCase(),
      bio: "",
      photoURL: "",
      photos: [],
      avatarCrop: { ...DEFAULT_CROP }
    };
  }

  if (!matchedUser) {
    searchStatus.textContent = "No user matches that exact username.";
    return;
  }

  searchStatus.textContent = "1 user found.";

  const card = document.createElement("button");
  card.type = "button";
  card.className = "user-card";

  const avatar = createAvatar(matchedUser, "user-avatar");

  const info = document.createElement("div");
  info.className = "user-card-info";

  const name = document.createElement("h3");
  name.textContent = matchedUser.nickname;

  const username = document.createElement("p");
  username.textContent = "@" + matchedUser.username;

  info.appendChild(name);
  info.appendChild(username);

  const arrow = document.createElement("span");
  arrow.className = "user-card-arrow";
  arrow.textContent = "→";

  card.appendChild(avatar);
  card.appendChild(info);
  card.appendChild(arrow);

  card.addEventListener("click", () => {
    openOtherProfile(matchedUser, searchContent);
  });

  userResults.appendChild(card);
});

// ========================================
// 20. AVATAR, CROP POSITIONING & GALLERY
// ========================================

function normalizeCrop(crop) {
  if (!crop || typeof crop !== "object") {
    return { ...DEFAULT_CROP };
  }
  const x = typeof crop.x === "number" && Number.isFinite(crop.x) ? crop.x : 0;
  const y = typeof crop.y === "number" && Number.isFinite(crop.y) ? crop.y : 0;
  const scale =
    typeof crop.scale === "number" && Number.isFinite(crop.scale)
      ? Math.max(1, Math.min(2.5, crop.scale))
      : 1;

  return { x, y, scale };
}

function isValidAvatarPhoto(photo) {
  const value = (photo || "").trim();
  return (
    value.startsWith("https://") ||
    value.startsWith("http://") ||
    value.startsWith("data:image/")
  );
}

function createAvatar(profile, className) {
  const avatar = document.createElement("div");
  avatar.className = className;

  renderAvatarContent(avatar, profile);

  return avatar;
}

function renderAvatarContent(targetElement, profile, overrideCrop = null) {
  targetElement.innerHTML = "";

  const photo = (profile.photoURL || "").trim();
  const fallbackLetter = (profile.nickname || "G").charAt(0).toUpperCase();
  const crop = normalizeCrop(overrideCrop || profile.avatarCrop);

  if (isValidAvatarPhoto(photo)) {
    const image = document.createElement("img");
    image.src = photo;
    image.alt = "Profile photo";

    const applyTransform = () => {
      const boxSize = targetElement.clientWidth || 100;
      const natW = image.naturalWidth || 1;
      const natH = image.naturalHeight || 1;
      const aspect = natW / natH;

      let baseW = boxSize;
      let baseH = boxSize;

      if (aspect >= 1) {
        baseW = boxSize;
        baseH = boxSize / aspect;
      } else {
        baseH = boxSize;
        baseW = boxSize * aspect;
      }

      image.style.width = `${baseW}px`;
      image.style.height = `${baseH}px`;
      image.style.transform = `translate(${crop.x * boxSize}px, ${crop.y * boxSize}px) scale(${crop.scale})`;
      image.style.transformOrigin = "center center";
    };

    image.onload = applyTransform;
    image.onerror = () => {
      targetElement.innerHTML = "";
      targetElement.textContent = fallbackLetter;
    };

    targetElement.appendChild(image);
    requestAnimationFrame(applyTransform);
  } else {
    targetElement.textContent = fallbackLetter;
  }
}

function renderGalleryGrid(container, photos, ownerLabel, allowDownload = false) {
  container.innerHTML = "";

  const validPhotos = (photos || []).filter(isValidAvatarPhoto);

  if (validPhotos.length === 0) {
    const note = document.createElement("p");
    note.className = "gallery-empty-note";
    note.textContent = "No photos added yet.";
    container.appendChild(note);
    return;
  }

  validPhotos.forEach((photoSrc, index) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "gallery-thumb";
    btn.title = allowDownload ? "Tap to view or save photo" : "Tap to view photo";

    const img = document.createElement("img");
    img.src = photoSrc;
    img.alt = `${ownerLabel} photo ${index + 1}`;

    btn.appendChild(img);
    btn.addEventListener("click", () => {
      openPhotoViewer(
        photoSrc,
        `${ownerLabel} — Photo ${index + 1}`,
        `${ownerLabel.toLowerCase().replace(/\s+/g, "-")}-photo-${index + 1}.jpg`
      );
    });

    container.appendChild(btn);
  });
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read selected file."));
    reader.onload = () => {
      if (typeof reader.result === "string" && reader.result.startsWith("data:")) {
        resolve(reader.result);
      } else {
        reject(new Error("Invalid file data."));
      }
    };
    reader.readAsDataURL(file);
  });
}

function shrinkDataUrl(dataUrl, maxSize = 260, quality = 0.62) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        let width = img.naturalWidth || img.width || maxSize;
        let height = img.naturalHeight || img.height || maxSize;

        if (width > height) {
          if (width > maxSize) {
            height = Math.max(1, Math.round((height * maxSize) / width));
            width = maxSize;
          }
        } else {
          if (height > maxSize) {
            width = Math.max(1, Math.round((width * maxSize) / height));
            height = maxSize;
          }
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);

        const shrunk = canvas.toDataURL("image/jpeg", quality);
        resolve(shrunk && shrunk.startsWith("data:image/") ? shrunk : dataUrl);
      } catch (_) {
        resolve(dataUrl);
      }
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

// ========================================
// 21. LOAD MY PROFILE
// ========================================

async function loadMyProfile() {
  if (!activeUser) return;

  profileError.textContent = "";

  try {
    const profileRef = doc(db, "profiles", activeUser.uid);
    const profileSnapshot = await getDoc(profileRef);

    const data = profileSnapshot.exists() ? profileSnapshot.data() : {};
    const nick = data.nickname || activeUser.nickname;
    const uname = (data.username || usernameFor(activeUser)).toLowerCase();
    const bioText = data.bio || "No bio added yet.";
    const mainPhoto = isValidAvatarPhoto(data.photoURL) ? data.photoURL : "";
    const crop = normalizeCrop(data.avatarCrop);
    const pinHash = typeof data.privatePinHash === "string" ? data.privatePinHash : "";
    const galleryList = Array.isArray(data.photos)
      ? data.photos.filter(isValidAvatarPhoto)
      : [];

    if (mainPhoto && !galleryList.includes(mainPhoto)) {
      galleryList.unshift(mainPhoto);
    }

    myCurrentProfileData = {
      nickname: nick,
      username: uname,
      bio: bioText,
      photoURL: mainPhoto,
      photos: galleryList,
      avatarCrop: crop,
      privatePinHash: pinHash
    };

    activeUser.nickname = nick;

    profileNickname.textContent = nick;
    profileUsername.textContent = "@" + uname;
    profileBio.textContent = bioText;

    renderAvatarContent(
      profileAvatar,
      { nickname: nick, photoURL: mainPhoto },
      crop
    );

    renderGalleryGrid(myPhotoGallery, galleryList, nick, false);

  } catch (error) {
    console.error("MY PROFILE ERROR:", error);
    profileError.style.color = "#FF8585";
    profileError.textContent =
      "Profile error: " + (error.code || error.message);
  }
}

// ========================================
// 22. CROP DRAG & ZOOM CONTROLS
// ========================================

function updateCropPreviewUI() {
  const currentMain = editPhotoURL.value.trim();
  const nick = editNickname.value.trim() || activeUser?.nickname || "G";

  cropZoomSlider.value = String(draftCrop.scale);
  cropZoomValue.textContent = `${draftCrop.scale.toFixed(1)}x`;

  renderAvatarContent(
    editPhotoPreview,
    { nickname: nick, photoURL: currentMain },
    draftCrop
  );
}

cropZoomSlider.addEventListener("input", () => {
  draftCrop.scale = parseFloat(cropZoomSlider.value) || 1;
  updateCropPreviewUI();
});

resetCropButton.addEventListener("click", () => {
  draftCrop = { ...DEFAULT_CROP };
  updateCropPreviewUI();
});

cropStage.addEventListener("pointerdown", (e) => {
  if (!isValidAvatarPhoto(editPhotoURL.value.trim())) return;
  isDraggingCrop = true;
  cropStage.setPointerCapture(e.pointerId);
  dragStartPointer = { x: e.clientX, y: e.clientY };
  dragStartCrop = { x: draftCrop.x, y: draftCrop.y };
});

cropStage.addEventListener("pointermove", (e) => {
  if (!isDraggingCrop) return;
  const stageSize = cropStage.clientWidth || 112;
  const dx = (e.clientX - dragStartPointer.x) / stageSize;
  const dy = (e.clientY - dragStartPointer.y) / stageSize;

  draftCrop.x = Math.max(-0.85, Math.min(0.85, dragStartCrop.x + dx));
  draftCrop.y = Math.max(-0.85, Math.min(0.85, dragStartCrop.y + dy));
  updateCropPreviewUI();
});

function stopCropDrag() {
  isDraggingCrop = false;
}

cropStage.addEventListener("pointerup", stopCropDrag);
cropStage.addEventListener("pointercancel", stopCropDrag);

// ========================================
// 23. EDIT MY PROFILE & MULTI-PHOTO MANAGER
// ========================================

function renderDraftPhotosEditor() {
  editPhotosList.innerHTML = "";

  const currentMain = editPhotoURL.value.trim();
  updateCropPreviewUI();

  if (draftGalleryPhotos.length === 0) {
    const empty = document.createElement("p");
    empty.className = "gallery-empty-note";
    empty.textContent = "No photos added yet. Tap 'Add Photos' above.";
    editPhotosList.appendChild(empty);
    return;
  }

  draftGalleryPhotos.forEach((photoSrc, idx) => {
    const row = document.createElement("div");
    row.className = "edit-photo-row";

    const thumb = document.createElement("img");
    thumb.src = photoSrc;
    thumb.alt = `Photo ${idx + 1}`;
    thumb.className = "clickable-avatar";
    thumb.addEventListener("click", () => {
      openPhotoViewer(photoSrc, `Photo ${idx + 1}`, `photo-${idx + 1}.jpg`);
    });

    const actions = document.createElement("div");
    actions.className = "edit-photo-row-actions";

    const setMainBtn = document.createElement("button");
    setMainBtn.type = "button";
    setMainBtn.className = "mini-action-btn";
    setMainBtn.textContent = currentMain === photoSrc ? "Main ✓" : "Set Main";
    setMainBtn.addEventListener("click", () => {
      editPhotoURL.value = photoSrc;
      draftCrop = { ...DEFAULT_CROP };
      renderDraftPhotosEditor();
    });

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "danger-mini-button";
    delBtn.textContent = "Delete";
    delBtn.addEventListener("click", () => {
      draftGalleryPhotos.splice(idx, 1);
      if (editPhotoURL.value.trim() === photoSrc) {
        editPhotoURL.value = draftGalleryPhotos[0] || "";
        draftCrop = { ...DEFAULT_CROP };
      }
      renderDraftPhotosEditor();
    });

    actions.appendChild(setMainBtn);
    actions.appendChild(delBtn);

    row.appendChild(thumb);
    row.appendChild(actions);
    editPhotosList.appendChild(row);
  });
}

editProfileButton.addEventListener("click", async () => {
  if (!activeUser) return;

  profileError.textContent = "";
  profileError.style.color = "#FF8585";
  photoUploadStatus.textContent = "";
  photoFileInput.value = "";

  try {
    const profileRef = doc(db, "profiles", activeUser.uid);
    const profileSnapshot = await getDoc(profileRef);
    const profile = profileSnapshot.exists() ? profileSnapshot.data() : {};

    const currentNick = profile.nickname || activeUser.nickname;
    const currentPhoto = isValidAvatarPhoto(profile.photoURL) ? profile.photoURL : "";
    const existingPhotos = Array.isArray(profile.photos)
      ? profile.photos.filter(isValidAvatarPhoto)
      : [];

    if (currentPhoto && !existingPhotos.includes(currentPhoto)) {
      existingPhotos.unshift(currentPhoto);
    }

    draftGalleryPhotos = [...existingPhotos];
    draftCrop = normalizeCrop(profile.avatarCrop);
    editNickname.value = currentNick;
    editBio.value = profile.bio || "";
    editPhotoURL.value = currentPhoto;

    renderDraftPhotosEditor();
    editProfileForm.classList.remove("hidden");

  } catch (error) {
    profileError.textContent =
      "Could not open editor: " + (error.code || error.message);
  }
});

choosePhotoButton.addEventListener("click", () => {
  photoFileInput.value = "";
  photoFileInput.click();
});

photoFileInput.addEventListener("change", async () => {
  const files = Array.from(photoFileInput.files || []);
  if (files.length === 0) {
    photoUploadStatus.textContent = "No file selected.";
    return;
  }

  profileError.style.color = "#FF8585";
  profileError.textContent = "";
  photoUploadStatus.textContent = `Reading ${files.length} selected file(s)...`;

  let addedCount = 0;

  try {
    choosePhotoButton.disabled = true;
    choosePhotoButton.textContent = "Adding...";

    for (const file of files) {
      if (draftGalleryPhotos.length >= MAX_GALLERY_PHOTOS) {
        profileError.textContent =
          `Spark free plan limit: up to ${MAX_GALLERY_PHOTOS} photos.`;
        break;
      }

      const rawDataUrl = await readFileAsDataUrl(file);
      const finalPhoto = await shrinkDataUrl(rawDataUrl);

      if (!isValidAvatarPhoto(finalPhoto)) {
        profileError.textContent = "Selected file could not be read as an image.";
        continue;
      }

      const projectedSize =
        draftGalleryPhotos.join("").length + finalPhoto.length;

      if (projectedSize > MAX_TOTAL_PHOTO_CHARS) {
        profileError.textContent =
          "Reached Spark free storage limit for profile photos.";
        break;
      }

      draftGalleryPhotos.push(finalPhoto);
      addedCount++;

      if (!editPhotoURL.value.trim()) {
        editPhotoURL.value = finalPhoto;
        draftCrop = { ...DEFAULT_CROP };
      }
    }

    renderDraftPhotosEditor();

    if (addedCount > 0) {
      photoUploadStatus.textContent =
        `${addedCount} photo(s) added. Position inside circle above, then tap "Save Changes".`;
    } else {
      photoUploadStatus.textContent = "0 photos added.";
    }

  } catch (error) {
    console.error("PHOTO PICK ERROR:", error);
    profileError.textContent = error.message || "Could not add photo.";
    photoUploadStatus.textContent = "Photo add failed.";
  } finally {
    choosePhotoButton.disabled = false;
    choosePhotoButton.textContent = "Add Photos";
  }
});

removePhotoButton.addEventListener("click", () => {
  editPhotoURL.value = "";
  draftCrop = { ...DEFAULT_CROP };
  photoUploadStatus.textContent = "Main photo removed. Tap 'Save Changes' to save.";
  renderDraftPhotosEditor();
});

cancelProfileButton.addEventListener("click", () => {
  editProfileForm.classList.add("hidden");
  profileError.textContent = "";
  photoUploadStatus.textContent = "";
  profileError.style.color = "#FF8585";
});

editProfileForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!activeUser) return;

  const nickname = editNickname.value.trim();
  const bio = editBio.value.trim();
  const mainPhoto = editPhotoURL.value.trim();
  const cleanPhotos = draftGalleryPhotos
    .filter(isValidAvatarPhoto)
    .slice(0, MAX_GALLERY_PHOTOS);
  const normalizedCrop = normalizeCrop(draftCrop);

  profileError.style.color = "#FF8585";
  profileError.textContent = "";

  if (!nickname) {
    profileError.textContent = "Nickname is required.";
    return;
  }

  if (mainPhoto && !isValidAvatarPhoto(mainPhoto)) {
    profileError.textContent = "Unsupported main photo format.";
    return;
  }

  const totalPayloadSize = mainPhoto.length + cleanPhotos.join("").length;
  if (totalPayloadSize > 900000) {
    profileError.textContent = "Total photo size exceeds Spark Firestore limit.";
    return;
  }

  saveProfileButton.disabled = true;
  saveProfileButton.textContent = "Saving...";
  photoUploadStatus.textContent = "Saving profile to Firestore...";

  try {
    const profileRef = doc(db, "profiles", activeUser.uid);

    await setDoc(
      profileRef,
      {
        nickname,
        username: usernameFor(activeUser),
        bio,
        photoURL: mainPhoto,
        photos: cleanPhotos,
        avatarCrop: normalizedCrop
      },
      { merge: true }
    );

    activeUser.nickname = nickname;
    photoUploadStatus.textContent = "";

    editProfileForm.classList.add("hidden");
    await loadMyProfile();

    profileError.style.color = "#B9FFD0";
    profileError.textContent = "Profile saved successfully.";

  } catch (error) {
    console.error("PROFILE UPDATE ERROR:", error);
    profileError.style.color = "#FF8585";
    profileError.textContent =
      "Save error: " + (error.code || error.message);
    photoUploadStatus.textContent = "Could not save to Firestore.";

  } finally {
    saveProfileButton.disabled = false;
    saveProfileButton.textContent = "Save Changes";
  }
});

// ========================================
// 24. SETTINGS, PRIVATE AREA & OWNER DASHBOARD
// ========================================

function openSettingsPage() {
  if (!activeUser) return;
  showAppContent(settingsContent);
  settingsAccountInfo.textContent =
    `${activeUser.nickname} (@${usernameFor(activeUser)})`;
}

settingsEditProfileBtn.addEventListener("click", async () => {
  showAppContent(profileContent);
  await loadMyProfile();
});

settingsLogoutBtn.addEventListener("click", () => {
  logoutButton.click();
});

// --- PRIVATE AREA ---

async function getSavedPrivatePinHash() {
  if (!activeUser) return "";
  const localKey = `green_private_pin_${activeUser.uid}`;
  const localHash = localStorage.getItem(localKey);
  if (localHash && localHash.length === 64) {
    return localHash;
  }

  try {
    const snap = await getDoc(doc(db, "profiles", activeUser.uid));
    if (snap.exists()) {
      const remoteHash = snap.data().privatePinHash;
      if (typeof remoteHash === "string" && remoteHash.length === 64) {
        localStorage.setItem(localKey, remoteHash);
        return remoteHash;
      }
    }
  } catch (_) {
    // Ignore read fallback error
  }
  return "";
}

async function savePrivatePinHashEverywhere(pinHash) {
  if (!activeUser) return;
  const localKey = `green_private_pin_${activeUser.uid}`;
  if (pinHash) {
    localStorage.setItem(localKey, pinHash);
  } else {
    localStorage.removeItem(localKey);
  }

  await setDoc(
    doc(db, "profiles", activeUser.uid),
    {
      nickname: activeUser.nickname,
      username: usernameFor(activeUser),
      privatePinHash: pinHash || ""
    },
    { merge: true }
  );
}

async function syncPrivateVaultUI() {
  privateLockError.textContent = "";
  privatePinChangeStatus.textContent = "";
  privatePinInput.value = "";
  newPrivatePinInput.value = "";

  if (privateVaultUnlocked) {
    privateLockBox.classList.add("hidden");
    privateVaultBox.classList.remove("hidden");
    return;
  }

  privateVaultBox.classList.add("hidden");
  privateLockBox.classList.remove("hidden");

  const existingHash = await getSavedPrivatePinHash();
  if (!existingHash) {
    privateLockTitle.textContent = "Set New Private Area PIN";
    privateLockSubtitle.textContent =
      "No PIN is set right now. Enter a new PIN (min 4 characters) to create and unlock your vault.";
    unlockPrivateBtn.textContent = "Set & Unlock Vault";
  } else {
    privateLockTitle.textContent = "Unlock Private Area";
    privateLockSubtitle.textContent =
      "Enter your Private Area PIN or use 'Reset Forgot PIN' below if forgotten.";
    unlockPrivateBtn.textContent = "Unlock Vault";
  }
}

openPrivateAreaBtn.addEventListener("click", async () => {
  if (!activeUser) return;
  showAppContent(privateAreaContent);
  await syncPrivateVaultUI();
  if (privateVaultUnlocked) {
    await loadPrivateNotes();
  }
});

backFromPrivateBtn.addEventListener("click", () => {
  openSettingsPage();
});

lockPrivateBtn.addEventListener("click", async () => {
  privateVaultUnlocked = false;
  await syncPrivateVaultUI();
});

resetPrivatePinBtn.addEventListener("click", async () => {
  if (!activeUser) return;
  privateLockError.style.color = "#FF8585";
  privateLockError.textContent = "Resetting Private PIN...";
  resetPrivatePinBtn.disabled = true;

  try {
    privateVaultUnlocked = false;
    await savePrivatePinHashEverywhere("");
    await syncPrivateVaultUI();
    privateLockError.style.color = "#B9FFD0";
    privateLockError.textContent =
      "Private PIN reset! Enter a new PIN above to set and unlock.";
  } catch (err) {
    privateLockError.style.color = "#FF8585";
    privateLockError.textContent =
      "Reset error: " + (err.code || err.message);
  } finally {
    resetPrivatePinBtn.disabled = false;
  }
});

unlockPrivateBtn.addEventListener("click", async () => {
  if (!activeUser) return;
  const pin = privatePinInput.value.trim();
  privateLockError.style.color = "#FF8585";

  if (!pin || pin.length < 4) {
    privateLockError.textContent = "Enter at least 4 characters for your Private PIN.";
    return;
  }

  privateLockError.textContent = "";
  const pinHash = await sha256Hex(pin);
  const savedHash = await getSavedPrivatePinHash();

  if (!savedHash) {
    try {
      await savePrivatePinHashEverywhere(pinHash);
      privateVaultUnlocked = true;
      await syncPrivateVaultUI();
      await loadPrivateNotes();
    } catch (err) {
      privateLockError.textContent =
        "Could not save PIN: " + (err.code || err.message);
    }
    return;
  }

  if (savedHash === pinHash) {
    privateVaultUnlocked = true;
    await syncPrivateVaultUI();
    await loadPrivateNotes();
  } else {
    privateLockError.textContent =
      "Incorrect Private PIN. Tap 'Reset Forgot PIN' if you forgot it.";
  }
});

changePrivatePinForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!activeUser || !privateVaultUnlocked) return;

  const nextPin = newPrivatePinInput.value.trim();
  if (nextPin.length < 4) {
    privatePinChangeStatus.textContent = "New PIN must be at least 4 characters.";
    return;
  }

  savePrivatePinBtn.disabled = true;
  privatePinChangeStatus.textContent = "Updating Private PIN...";

  try {
    const nextHash = await sha256Hex(nextPin);
    await savePrivatePinHashEverywhere(nextHash);
    newPrivatePinInput.value = "";
    privatePinChangeStatus.textContent =
      "Private PIN / password changed successfully.";
  } catch (err) {
    privatePinChangeStatus.textContent =
      "Error: " + (err.code || err.message);
  } finally {
    savePrivatePinBtn.disabled = false;
  }
});

async function loadPrivateNotes() {
  if (!activeUser) return;
  privateNotesList.innerHTML = "";
  try {
    const notesRef = collection(db, "profiles", activeUser.uid, "private_notes");
    const snap = await getDocs(query(notesRef, orderBy("updatedAt", "desc")));
    if (snap.empty) {
      privateNotesList.innerHTML =
        '<p class="gallery-empty-note">No private notes yet.</p>';
      return;
    }

    snap.forEach((docSnap) => {
      const n = docSnap.data();
      const card = document.createElement("div");
      card.className = "note-item-card";

      const top = document.createElement("div");
      top.className = "note-item-top";

      const title = document.createElement("div");
      title.className = "note-item-title";
      title.textContent = n.title || "Private Note";

      const del = document.createElement("button");
      del.type = "button";
      del.className = "danger-mini-button";
      del.textContent = "Delete";
      del.addEventListener("click", async () => {
        await deleteDoc(doc(db, "profiles", activeUser.uid, "private_notes", docSnap.id));
        await loadPrivateNotes();
      });

      top.appendChild(title);
      top.appendChild(del);

      const body = document.createElement("div");
      body.className = "note-item-body";
      body.textContent = n.body || "";

      card.appendChild(top);
      card.appendChild(body);
      privateNotesList.appendChild(card);
    });
  } catch (err) {
    privateNotesList.innerHTML = `<p class="error-message">Could not load notes: ${err.code || err.message}</p>`;
  }
}

privateNoteForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!activeUser || !privateVaultUnlocked) return;

  const title = privateNoteTitle.value.trim() || "Private Note";
  const body = privateNoteBody.value.trim();
  if (!body) return;

  savePrivateNoteBtn.disabled = true;
  privateNoteStatus.textContent = "Saving...";

  try {
    await addDoc(
      collection(db, "profiles", activeUser.uid, "private_notes"),
      {
        title,
        body,
        updatedAt: serverTimestamp()
      }
    );
    privateNoteTitle.value = "";
    privateNoteBody.value = "";
    privateNoteStatus.textContent = "Note saved.";
    await loadPrivateNotes();
  } catch (err) {
    privateNoteStatus.textContent = "Error: " + (err.code || err.message);
  } finally {
    savePrivateNoteBtn.disabled = false;
  }
});

// --- OWNER DASHBOARD ---

const HOSTED_URL_STORAGE_KEY = "green_public_hosted_url";

function loadSavedHostedUrl() {
  const saved = (localStorage.getItem(HOSTED_URL_STORAGE_KEY) || "").trim() || DEFAULT_HOSTED_URL;
  if (publicHostedUrlInput) {
    publicHostedUrlInput.value = saved;
  }
}

loadSavedHostedUrl();

if (publicHostedUrlInput) {
  publicHostedUrlInput.addEventListener("change", () => {
    const val = publicHostedUrlInput.value.trim();
    if (val) {
      localStorage.setItem(HOSTED_URL_STORAGE_KEY, val);
    } else {
      localStorage.removeItem(HOSTED_URL_STORAGE_KEY);
    }
  });
}

function resolveBaseAppUrl() {
  const customInput = (publicHostedUrlInput?.value || "").trim();
  const savedCustom = (localStorage.getItem(HOSTED_URL_STORAGE_KEY) || "").trim();
  const chosen = customInput || savedCustom;

  if (chosen) {
    return chosen.split("?")[0].split("#")[0];
  }

  return `${window.location.origin}${window.location.pathname}`;
}

function buildCleanAppAccessLink(explicitUsername = "") {
  const baseUrl = resolveBaseAppUrl();
  const typedUsername = (explicitUsername || managedUsernameInput.value || "")
    .trim()
    .toLowerCase()
    .replace(/^@+/, "");

  if (typedUsername) {
    return `${baseUrl}?u=${encodeURIComponent(typedUsername)}`;
  }
  return baseUrl;
}

generateAccessLinkBtn.addEventListener("click", () => {
  const link = buildCleanAppAccessLink();
  generatedUserLinkInput.value = link;
  generatedLinkStatus.textContent =
    "Link generated! Share it or open it in another browser. Sign-in requires your assigned username & password.";
});

copyAccessLinkBtn.addEventListener("click", async () => {
  const link = generatedUserLinkInput.value.trim() || buildCleanAppAccessLink();
  generatedUserLinkInput.value = link;

  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(link);
    } else {
      generatedUserLinkInput.select();
      document.execCommand("copy");
    }
    generatedLinkStatus.textContent = "Link copied to clipboard!";
  } catch (_) {
    generatedUserLinkInput.select();
    generatedLinkStatus.textContent = "Select the link above and copy it.";
  }
});

function prefillUsernameFromUrlQuery() {
  try {
    const params = new URLSearchParams(window.location.search);
    const hintUser = (params.get("u") || "")
      .trim()
      .toLowerCase()
      .replace(/^@+/, "");
    if (hintUser && usernameInput) {
      usernameInput.value = hintUser;
    }
  } catch (_) {
    // Ignore URL query parsing issues
  }
}

prefillUsernameFromUrlQuery();

function syncOwnerGateUI() {
  ownerGateError.textContent = "";
  ownerPasscodeInput.value = "";
  if (ownerDashboardUnlocked) {
    ownerGateBox.classList.add("hidden");
    ownerPanelBox.classList.remove("hidden");
  } else {
    ownerPanelBox.classList.add("hidden");
    ownerGateBox.classList.remove("hidden");
  }
}

async function getExpectedOwnerPasscodeHash() {
  const defaultHash = await sha256Hex(DEFAULT_OWNER_PASSCODE);
  try {
    const gateSnap = await getDoc(doc(db, "config", "owner_gate"));
    if (gateSnap.exists() && typeof gateSnap.data().passcodeHash === "string") {
      return gateSnap.data().passcodeHash;
    }
  } catch (_) {
    // Fallback to default hash if not initialized yet
  }
  return defaultHash;
}

openOwnerDashboardBtn.addEventListener("click", async () => {
  if (!activeUser) return;
  showAppContent(ownerDashboardContent);
  loadSavedHostedUrl();
  syncOwnerGateUI();
  if (ownerDashboardUnlocked) {
    await renderManagedUsersList();
  }
});

backFromOwnerBtn.addEventListener("click", () => {
  openSettingsPage();
});

lockOwnerBtn.addEventListener("click", () => {
  ownerDashboardUnlocked = false;
  syncOwnerGateUI();
});

unlockOwnerBtn.addEventListener("click", async () => {
  if (!activeUser) return;
  const entered = ownerPasscodeInput.value.trim();
  if (!entered) {
    ownerGateError.textContent = "Enter the Owner Passcode.";
    return;
  }

  ownerGateError.textContent = "";
  const enteredHash = await sha256Hex(entered);
  const expectedHash = await getExpectedOwnerPasscodeHash();

  if (enteredHash === expectedHash) {
    ownerDashboardUnlocked = true;
    syncOwnerGateUI();
    await renderManagedUsersList();
  } else {
    ownerGateError.textContent = "Invalid Owner Passcode.";
  }
});

changeOwnerPasscodeForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!activeUser || !ownerDashboardUnlocked) return;

  const nextCode = newOwnerPasscodeInput.value.trim();
  if (nextCode.length < 4) {
    ownerPasscodeStatus.textContent = "Passcode must be at least 4 characters.";
    return;
  }

  saveOwnerPasscodeBtn.disabled = true;
  ownerPasscodeStatus.textContent = "Updating Owner Passcode...";

  try {
    const nextHash = await sha256Hex(nextCode);
    await setDoc(
      doc(db, "config", "owner_gate"),
      {
        passcodeHash: nextHash,
        updatedAt: serverTimestamp()
      },
      { merge: true }
    );
    newOwnerPasscodeInput.value = "";
    ownerPasscodeStatus.textContent =
      "Owner Passcode updated across devices. Use the new passcode next time.";
  } catch (err) {
    ownerPasscodeStatus.textContent = "Error: " + (err.code || err.message);
  } finally {
    saveOwnerPasscodeBtn.disabled = false;
  }
});

registerManagedUserForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!activeUser || !ownerDashboardUnlocked) return;

  const username = managedUsernameInput.value
    .trim()
    .toLowerCase()
    .replace(/^@+/, "");
  const nickname = managedNicknameInput.value.trim();
  const uid = managedUidInput.value.trim();
  const email = managedEmailInput.value.trim().toLowerCase();
  const role = managedRoleSelect.value;
  const status = managedStatusSelect.value;

  if (!username || !nickname || !uid || !email) {
    managedUserStatusText.textContent =
      "Username, nickname, Firebase Auth UID, and email are required.";
    return;
  }

  saveManagedUserBtn.disabled = true;
  managedUserStatusText.textContent = "Registering user...";

  try {
    await setDoc(
      doc(db, "users", uid),
      {
        uid,
        email,
        username,
        nickname,
        role,
        status,
        updatedAt: serverTimestamp()
      },
      { merge: true }
    );

    await setDoc(
      doc(db, "usernames", username),
      {
        uid,
        email,
        username,
        updatedAt: serverTimestamp()
      },
      { merge: true }
    );

    await setDoc(
      doc(db, "profiles", uid),
      {
        nickname,
        username,
        bio: "",
        photoURL: "",
        photos: [],
        avatarCrop: { ...DEFAULT_CROP }
      },
      { merge: true }
    );

    const shareLink = buildCleanAppAccessLink(username);
    generatedUserLinkInput.value = shareLink;

    managedUsernameInput.value = "";
    managedNicknameInput.value = "";
    managedUidInput.value = "";
    managedEmailInput.value = "";
    managedUserStatusText.textContent =
      `Registered @${username} (${nickname})! Access link ready above.`;
    generatedLinkStatus.textContent =
      `Ready to copy or open for @${username}.`;
    await renderManagedUsersList();
  } catch (err) {
    managedUserStatusText.textContent = "Error: " + (err.code || err.message);
  } finally {
    saveManagedUserBtn.disabled = false;
  }
});

async function setManagedUserStatus(userRecord, nextStatus) {
  if (!activeUser || !ownerDashboardUnlocked || !userRecord?.uid) return;
  managedUserStatusText.textContent = `Updating @${userRecord.username} to ${nextStatus}...`;
  try {
    await updateDoc(doc(db, "users", userRecord.uid), {
      status: nextStatus,
      updatedAt: serverTimestamp()
    });
    managedUserStatusText.textContent =
      `@${userRecord.username} is now ${nextStatus}.`;
    await renderManagedUsersList();
  } catch (err) {
    managedUserStatusText.textContent = "Error: " + (err.code || err.message);
  }
}

async function deleteManagedUserRecord(userRecord) {
  if (!activeUser || !ownerDashboardUnlocked || !userRecord?.uid) return;
  const uname = (userRecord.username || "").toLowerCase();
  managedUserStatusText.textContent = `Deleting @${uname || userRecord.uid}...`;

  try {
    await setDoc(
      doc(db, "users", userRecord.uid),
      {
        status: "deleted",
        deletedAt: serverTimestamp()
      },
      { merge: true }
    );

    await deleteDoc(doc(db, "users", userRecord.uid));
    if (uname) {
      await deleteDoc(doc(db, "usernames", uname));
    }
    await deleteDoc(doc(db, "profiles", userRecord.uid));

    removePeerFromStartedChats(userRecord.uid);
    if (activeChatPeer && activeChatPeer.uid === userRecord.uid) {
      await showChatsList();
    }

    managedUserStatusText.textContent =
      `Deleted @${uname || userRecord.uid} from Firestore database. (Note: if you also want to remove the Auth login account itself, delete it in Firebase Console -> Authentication -> Users.)`;
    await renderManagedUsersList();
  } catch (err) {
    managedUserStatusText.textContent = "Error: " + (err.code || err.message);
  }
}

async function renderManagedUsersList() {
  const list = await loadManagedUsersIntoCache();
  managedUsersList.innerHTML = "";

  const visibleList = (list || []).filter((u) => u.status !== "deleted");

  if (!visibleList || visibleList.length === 0) {
    managedUsersList.innerHTML =
      '<p class="gallery-empty-note">No registered users yet.</p>';
    return;
  }

  visibleList.forEach((u) => {
    const currentStatus = u.status || "active";
    const row = document.createElement("div");
    row.className = "note-item-card";

    const top = document.createElement("div");
    top.className = "note-item-top";

    const title = document.createElement("div");
    title.className = "note-item-title";
    title.textContent = `${u.nickname || u.username} (@${u.username})`;

    const badge = document.createElement("span");
    badge.className = "settings-sub";
    badge.textContent = `${u.role || "user"} • ${currentStatus}`;

    top.appendChild(title);
    top.appendChild(badge);

    const uidText = document.createElement("div");
    uidText.className = "settings-sub";
    uidText.textContent = `UID: ${u.uid} • ${u.email || ""}`;

    const actions = document.createElement("div");
    actions.className = "edit-photo-row-actions";
    actions.style.marginTop = "6px";

    const toggleBtn = document.createElement("button");
    toggleBtn.type = "button";
    toggleBtn.className = "mini-action-btn";
    const nextStatus = currentStatus === "suspended" ? "active" : "suspended";
    toggleBtn.textContent = currentStatus === "suspended" ? "Set Active" : "Set Suspended";
    toggleBtn.addEventListener("click", async () => {
      await setManagedUserStatus(u, nextStatus);
    });

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "danger-mini-button";
    delBtn.textContent = "Delete";
    delBtn.addEventListener("click", async () => {
      await deleteManagedUserRecord(u);
    });

    actions.appendChild(toggleBtn);
    actions.appendChild(delBtn);

    row.appendChild(top);
    row.appendChild(uidText);
    row.appendChild(actions);
    managedUsersList.appendChild(row);
  });
}

// ========================================
// 25. OPEN OTHER USER PROFILE
// ========================================

function openOtherProfile(profile, returnTarget = searchContent) {
  selectedProfile = profile;
  lastProfileReturnTarget = returnTarget;

  showAppContent(otherProfileContent);

  otherProfileNickname.textContent = profile.nickname;
  otherProfileUsername.textContent = "@" + (profile.username || "user");
  otherProfileBio.textContent =
    profile.bio || "No bio added yet.";

  renderAvatarContent(
    otherProfileAvatar,
    profile,
    normalizeCrop(profile.avatarCrop)
  );

  const otherPhotos = Array.isArray(profile.photos) && profile.photos.length > 0
    ? profile.photos
    : (isValidAvatarPhoto(profile.photoURL) ? [profile.photoURL] : []);

  renderGalleryGrid(
    otherPhotoGallery,
    otherPhotos,
    profile.nickname || "User",
    true
  );
}

backToSearchButton.addEventListener("click", async () => {
  if (lastProfileReturnTarget === chatContent) {
    if (activeChatPeer) {
      openConversationWithPeer(activeChatPeer);
    } else {
      await showChatsList();
    }
    return;
  }

  showAppContent(searchContent);
});

// ========================================
// 26. MESSAGE USER
// ========================================

messageUserButton.addEventListener("click", () => {
  if (!activeUser || !selectedProfile) return;

  const isKnownUser =
    Object.values(accounts).some((account) => account.uid === selectedProfile.uid) ||
    managedUsersCache.some((u) => u.uid === selectedProfile.uid && u.status !== "deleted") ||
    currentProfiles.some((p) => p.uid === selectedProfile.uid);

  if (!isKnownUser) {
    alert("This user does not have an available chat yet.");
    return;
  }

  markChatStartedWithPeer(selectedProfile.uid);
  openConversationWithPeer(selectedProfile);
});

// ========================================
// 27. LOGOUT
// ========================================

logoutButton.addEventListener("click", async () => {
  logoutButton.disabled = true;

  try {
    if (unsubscribeMessages) {
      unsubscribeMessages();
      unsubscribeMessages = null;
    }

    privateVaultUnlocked = false;
    ownerDashboardUnlocked = false;

    await signOut(auth);

    activeUser = null;
    selectedProfile = null;
    activeChatPeer = null;

    loginForm.reset();
    messageInput.value = "";
    loginError.textContent = "";
    chatError.textContent = "";

    showPage(welcomePage);

  } catch (error) {
    console.error("LOGOUT ERROR:", error);
    chatError.textContent =
      "Logout error: " + (error.code || error.message);

  } finally {
    logoutButton.disabled = false;
  }
});

// ========================================
// 28. AUTHENTICATION STATE
// ========================================

onAuthStateChanged(auth, async (user) => {
  if (!user) {
    activeUser = null;
    privateVaultUnlocked = false;
    ownerDashboardUnlocked = false;

    if (unsubscribeMessages) {
      unsubscribeMessages();
      unsubscribeMessages = null;
    }

    if (!loginInProgress) {
      showPage(welcomePage);
    }

    return;
  }

  const matchingAccount = await resolveAccountByUid(user.uid);

  if (!matchingAccount) {
    activeUser = null;

    loginError.textContent =
      "This Firebase account is not authorized.";

    await signOut(auth);
    showPage(loginPage);
    return;
  }

  activeUser = matchingAccount;

  showPage(chatPage);
  await showChatsList();
});

// ========================================
// 29. INITIAL PAGE
// ========================================

showPage(welcomePage);
