import {
  doc,
  collection,
  setDoc,
  deleteDoc,
  onSnapshot,
  getDocs,
  getDoc,
  query,
  orderBy,
} from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "./firebase";
import { Profile, TrackerLog, CustomChallenge, ChatMessage } from "./types";

// Helper paths
const getUserDocRef = (uid: string) => doc(db, "users", uid);
const getLogsCollectionRef = (uid: string) => collection(db, "users", uid, "logs");
const getChallengesCollectionRef = (uid: string) => collection(db, "users", uid, "challenges");
const getChatsCollectionRef = (uid: string) => collection(db, "users", uid, "chats");

// Realtime listeners with error handler callbacks
export function syncUserProfile(uid: string, callback: (profile: Profile) => void) {
  const docRef = getUserDocRef(uid);
  return onSnapshot(
    docRef,
    (snapshot) => {
      if (snapshot.exists()) {
        callback(snapshot.data() as Profile);
      }
    },
    (err) => {
      handleFirestoreError(err, OperationType.GET, `users/${uid}`);
    }
  );
}

export function syncTrackerLogs(uid: string, callback: (logs: TrackerLog[]) => void) {
  const colRef = getLogsCollectionRef(uid);
  // Sort logs by date descending, or order locally
  const q = query(colRef);
  return onSnapshot(
    q,
    (snapshot) => {
      const logs: TrackerLog[] = [];
      snapshot.forEach((doc) => {
        logs.push(doc.data() as TrackerLog);
      });
      // Sort newest first by id or createdAt
      logs.sort((a, b) => b.id.localeCompare(a.id));
      callback(logs);
    },
    (err) => {
      handleFirestoreError(err, OperationType.LIST, `users/${uid}/logs`);
    }
  );
}

export function syncChallenges(uid: string, callback: (challenges: CustomChallenge[]) => void) {
  const colRef = getChallengesCollectionRef(uid);
  return onSnapshot(
    colRef,
    (snapshot) => {
      const challenges: CustomChallenge[] = [];
      snapshot.forEach((doc) => {
        challenges.push(doc.data() as CustomChallenge);
      });
      callback(challenges);
    },
    (err) => {
      handleFirestoreError(err, OperationType.LIST, `users/${uid}/challenges`);
    }
  );
}

export function syncChatMessages(uid: string, callback: (messages: ChatMessage[]) => void) {
  const colRef = getChatsCollectionRef(uid);
  return onSnapshot(
    colRef,
    (snapshot) => {
      const messages: ChatMessage[] = [];
      snapshot.forEach((doc) => {
        messages.push(doc.data() as ChatMessage);
      });
      // Sort message timeline chronologically
      messages.sort((a, b) => (a.createdAt || "").localeCompare(b.createdAt || ""));
      callback(messages);
    },
    (err) => {
      handleFirestoreError(err, OperationType.LIST, `users/${uid}/chats`);
    }
  );
}

// Write transactions with structured schema layouts
export async function saveProfileToCloud(uid: string, profile: Profile) {
  try {
    const docRef = getUserDocRef(uid);
    await setDoc(docRef, {
      ...profile,
      userId: uid,
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${uid}`);
  }
}

export async function saveLogToCloud(uid: string, log: TrackerLog) {
  try {
    const docRef = doc(db, "users", uid, "logs", log.id);
    await setDoc(docRef, {
      ...log,
      userId: uid,
      createdAt: log.createdAt || new Date().toISOString(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${uid}/logs/${log.id}`);
  }
}

export async function deleteLogFromCloud(uid: string, logId: string) {
  try {
    const docRef = doc(db, "users", uid, "logs", logId);
    await deleteDoc(docRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `users/${uid}/logs/${logId}`);
  }
}

export async function saveChallengeToCloud(uid: string, challenge: CustomChallenge) {
  try {
    const docRef = doc(db, "users", uid, "challenges", challenge.id);
    await setDoc(docRef, {
      ...challenge,
      userId: uid,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${uid}/challenges/${challenge.id}`);
  }
}

export async function saveChatMessageToCloud(uid: string, message: ChatMessage) {
  try {
    const docRef = doc(db, "users", uid, "chats", message.id);
    await setDoc(docRef, {
      ...message,
      userId: uid,
      createdAt: message.createdAt || new Date().toISOString(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${uid}/chats/${message.id}`);
  }
}

// Initial Sync migrator: Syncs existing offline progress to cloud when signing in for the first time
export async function syncLocalDataToCloud(
  uid: string,
  localProfile: Profile,
  localLogs: TrackerLog[],
  localChallenges: CustomChallenge[],
  localChats: ChatMessage[]
) {
  try {
    // 1. Profile Sync
    const profileRef = getUserDocRef(uid);
    const profileSnap = await getDoc(profileRef);
    if (!profileSnap.exists()) {
      await saveProfileToCloud(uid, localProfile);
    }

    // 2. Logs Sync
    const logsCol = getLogsCollectionRef(uid);
    const logsSnap = await getDocs(logsCol);
    if (logsSnap.empty && localLogs.length > 0) {
      for (const log of localLogs) {
        await saveLogToCloud(uid, log);
      }
    }

    // 3. Challenges Sync
    const chalCol = getChallengesCollectionRef(uid);
    const chalSnap = await getDocs(chalCol);
    if (chalSnap.empty && localChallenges.length > 0) {
      for (const chal of localChallenges) {
        await saveChallengeToCloud(uid, chal);
      }
    }

    // 4. Chats Sync
    const chatsCol = getChatsCollectionRef(uid);
    const chatsSnap = await getDocs(chatsCol);
    if (chatsSnap.empty && localChats.length > 0) {
      for (const chat of localChats) {
        await saveChatMessageToCloud(uid, chat);
      }
    }
  } catch (err) {
    console.error("Local-to-Cloud replication failure, continuing with cloud states:", err);
  }
}
