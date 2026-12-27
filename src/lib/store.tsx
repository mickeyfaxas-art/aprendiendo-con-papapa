import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  doc,
  onSnapshot,
  query,
  setDoc,
  addDoc,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
  signInWithGoogleFamily,
  signOutFamily,
} from './firebase';
import type {
  HomeMissionRecord,
  LearnerId,
  LearnerProgress,
  NotebookEntry,
  ParentId,
  TargetLearner,
  WeeklyMission,
} from '../types';

const MODULE_ID = 'electricidad-dc';

function makeEmptyProgress(learnerId: LearnerId): LearnerProgress {
  return {
    ownerId: '',
    sharedEmails: [],
    learnerId,
    moduleId: MODULE_ID,
    completedStations: [],
    checkpoint1Score: 0,
    finalScore: 0,
    totalStars: 0,
    badges: [],
    misconceptionsCleared: [],
    updatedAt: '',
  };
}

interface PortalContextValue {
  user: User | null;
  authReady: boolean;
  authBanner: { message: string; needsStandaloneBrowser?: boolean } | null;
  clearAuthBanner: () => void;
  signIn: () => Promise<User | null>;
  signOut: () => Promise<void>;
  progressByLearner: Record<LearnerId, LearnerProgress>;
  notebookEntries: NotebookEntry[];
  homeMissions: HomeMissionRecord[];
  weeklyMissions: WeeklyMission[];
  sharedFamilyEmails: string[];
  completeStation: (
    learnerId: LearnerId,
    stationId: string,
    opts?: { stars?: number; badgeId?: string; misconceptionId?: string; checkpoint1Score?: number; finalScore?: number }
  ) => Promise<boolean>;
  addNotebookEntry: (
    entry: Omit<NotebookEntry, 'id' | 'ownerId' | 'sharedEmails' | 'createdAt'>
  ) => Promise<boolean>;
  recordHomeMission: (
    record: Omit<HomeMissionRecord, 'id' | 'ownerId' | 'sharedEmails' | 'completedAt'>
  ) => Promise<boolean>;
  assignWeeklyMission: (
    mission: Omit<WeeklyMission, 'id' | 'ownerId' | 'sharedEmails' | 'status' | 'createdAt' | 'updatedAt'>
  ) => Promise<boolean>;
  toggleWeeklyMissionStatus: (mission: WeeklyMission) => Promise<boolean>;
  addFamilyEmail: (email: string) => Promise<boolean>;
}

const PortalContext = createContext<PortalContextValue | null>(null);

export const FamilyPortalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authBanner, setAuthBanner] = useState<{ message: string; needsStandaloneBrowser?: boolean } | null>(null);

  const [progressDocs, setProgressDocs] = useState<LearnerProgress[]>([]);
  const [notebookEntries, setNotebookEntries] = useState<NotebookEntry[]>([]);
  const [homeMissions, setHomeMissions] = useState<HomeMissionRecord[]>([]);
  const [weeklyMissions, setWeeklyMissions] = useState<WeeklyMission[]>([]);

  // Ephemeral preview state while unauthenticated (never written to localStorage)
  const [previewProgress, setPreviewProgress] = useState<Record<LearnerId, LearnerProgress>>({
    tomas: makeEmptyProgress('tomas'),
    manuel: makeEmptyProgress('manuel'),
    gonzalo: makeEmptyProgress('gonzalo'),
  });

  useEffect(() => {
    const unsubs: Unsubscribe[] = [];
    const cleanupListeners = () => {
      while (unsubs.length > 0) {
        const fn = unsubs.pop();
        fn?.();
      }
    };

    const unsubAuth = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
      cleanupListeners();

      if (!currentUser || !currentUser.email) {
        setProgressDocs([]);
        setNotebookEntries([]);
        setHomeMissions([]);
        setWeeklyMissions([]);
        return;
      }

      const emailLower = currentUser.email.toLowerCase();

      unsubs.push(
        onSnapshot(
          query(collection(db, 'learnerProgress'), where('sharedEmails', 'array-contains', emailLower)),
          (snap) => {
            const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as LearnerProgress) }));
            setProgressDocs(list);
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'learnerProgress')
        )
      );

      unsubs.push(
        onSnapshot(
          query(collection(db, 'notebookEntries'), where('sharedEmails', 'array-contains', emailLower)),
          (snap) => {
            const list = snap.docs
              .map((d) => ({ id: d.id, ...(d.data() as NotebookEntry) }))
              .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
            setNotebookEntries(list);
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'notebookEntries')
        )
      );

      unsubs.push(
        onSnapshot(
          query(collection(db, 'homeMissions'), where('sharedEmails', 'array-contains', emailLower)),
          (snap) => {
            const list = snap.docs
              .map((d) => ({ id: d.id, ...(d.data() as HomeMissionRecord) }))
              .sort((a, b) => (b.completedAt || '').localeCompare(a.completedAt || ''));
            setHomeMissions(list);
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'homeMissions')
        )
      );

      unsubs.push(
        onSnapshot(
          query(collection(db, 'weeklyMissions'), where('sharedEmails', 'array-contains', emailLower)),
          (snap) => {
            const list = snap.docs
              .map((d) => ({ id: d.id, ...(d.data() as WeeklyMission) }))
              .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
            setWeeklyMissions(list);
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'weeklyMissions')
        )
      );
    });

    return () => {
      cleanupListeners();
      unsubAuth();
    };
  }, []);

  const signIn = useCallback(async (): Promise<User | null> => {
    setAuthBanner(null);
    const res = await signInWithGoogleFamily();
    if (res.errorMessage) {
      setAuthBanner({
        message: res.errorMessage,
        needsStandaloneBrowser: res.needsStandaloneBrowser,
      });
    }
    return res.user;
  }, []);

  const signOut = useCallback(async () => {
    await signOutFamily();
  }, []);

  const ensureSignedIn = useCallback(async (): Promise<User | null> => {
    if (auth.currentUser) return auth.currentUser;
    return await signIn();
  }, [signIn]);

  const sharedFamilyEmails = useMemo(() => {
    const emailSet = new Set<string>();
    if (user?.email) emailSet.add(user.email.toLowerCase());
    if (user) {
      for (const d of progressDocs) {
        if (d.ownerId === user.uid) {
          d.sharedEmails?.forEach((e) => emailSet.add(e.toLowerCase()));
        }
      }
      for (const d of weeklyMissions) {
        if (d.ownerId === user.uid) {
          d.sharedEmails?.forEach((e) => emailSet.add(e.toLowerCase()));
        }
      }
    }
    return Array.from(emailSet).slice(0, 10);
  }, [user, progressDocs, weeklyMissions]);

  const progressByLearner = useMemo<Record<LearnerId, LearnerProgress>>(() => {
    if (!user) return previewProgress;
    const map: Record<LearnerId, LearnerProgress> = {
      tomas: makeEmptyProgress('tomas'),
      manuel: makeEmptyProgress('manuel'),
      gonzalo: makeEmptyProgress('gonzalo'),
    };
    for (const docItem of progressDocs) {
      if (docItem.moduleId === MODULE_ID && map[docItem.learnerId]) {
        // Prefer doc with more progress if multiple exist
        if (docItem.completedStations.length >= map[docItem.learnerId].completedStations.length) {
          map[docItem.learnerId] = docItem;
        }
      }
    }
    return map;
  }, [user, progressDocs, previewProgress]);

  const completeStation = useCallback(
    async (
      learnerId: LearnerId,
      stationId: string,
      opts?: {
        stars?: number;
        badgeId?: string;
        misconceptionId?: string;
        checkpoint1Score?: number;
        finalScore?: number;
      }
    ): Promise<boolean> => {
      const activeUser = await ensureSignedIn();
      if (!activeUser || !activeUser.email) {
        // Keep visible feedback in current session even if popup was cancelled
        setPreviewProgress((prev) => {
          const cur = prev[learnerId];
          const completedStations = cur.completedStations.includes(stationId)
            ? cur.completedStations
            : [...cur.completedStations, stationId];
          const badges =
            opts?.badgeId && !cur.badges.includes(opts.badgeId)
              ? [...cur.badges, opts.badgeId]
              : cur.badges;
          const misconceptionsCleared =
            opts?.misconceptionId && !cur.misconceptionsCleared.includes(opts.misconceptionId)
              ? [...cur.misconceptionsCleared, opts.misconceptionId]
              : cur.misconceptionsCleared;
          return {
            ...prev,
            [learnerId]: {
              ...cur,
              completedStations,
              badges,
              misconceptionsCleared,
              checkpoint1Score: Math.max(cur.checkpoint1Score, opts?.checkpoint1Score ?? 0),
              finalScore: Math.max(cur.finalScore, opts?.finalScore ?? 0),
              totalStars: cur.totalStars + (cur.completedStations.includes(stationId) ? 0 : opts?.stars ?? 10),
              updatedAt: new Date().toISOString(),
            },
          };
        });
        return false;
      }

      const existing = progressDocs.find(
        (d) => d.learnerId === learnerId && d.moduleId === MODULE_ID
      );
      const nowIso = new Date().toISOString();
      const emailLower = activeUser.email.toLowerCase();
      const emails = Array.from(
        new Set([...(existing?.sharedEmails || sharedFamilyEmails), emailLower])
      ).slice(0, 10);

      const alreadyDone = existing?.completedStations.includes(stationId) ?? false;
      const completedStations = alreadyDone
        ? existing!.completedStations
        : [...(existing?.completedStations || []), stationId].slice(0, 20);
      const badges =
        opts?.badgeId && !(existing?.badges || []).includes(opts.badgeId)
          ? [...(existing?.badges || []), opts.badgeId].slice(0, 20)
          : existing?.badges || [];
      const misconceptionsCleared =
        opts?.misconceptionId &&
        !(existing?.misconceptionsCleared || []).includes(opts.misconceptionId)
          ? [...(existing?.misconceptionsCleared || []), opts.misconceptionId].slice(0, 15)
          : existing?.misconceptionsCleared || [];

      const checkpoint1Score = Math.max(
        existing?.checkpoint1Score ?? 0,
        opts?.checkpoint1Score ?? 0
      );
      const finalScore = Math.max(existing?.finalScore ?? 0, opts?.finalScore ?? 0);
      const totalStars = Math.min(
        500,
        (existing?.totalStars ?? 0) + (alreadyDone ? 0 : opts?.stars ?? 10)
      );

      const docId = existing?.id || `${activeUser.uid}_${learnerId}_${MODULE_ID}`;
      const path = `learnerProgress/${docId}`;

      try {
        if (existing?.id) {
          await updateDoc(doc(db, 'learnerProgress', existing.id), {
            completedStations,
            checkpoint1Score,
            finalScore,
            totalStars,
            badges,
            misconceptionsCleared,
            updatedAt: nowIso,
          });
        } else {
          const payload: Omit<LearnerProgress, 'id'> = {
            ownerId: activeUser.uid,
            sharedEmails: emails,
            learnerId,
            moduleId: MODULE_ID,
            completedStations,
            checkpoint1Score,
            finalScore,
            totalStars,
            badges,
            misconceptionsCleared,
            updatedAt: nowIso,
          };
          await setDoc(doc(db, 'learnerProgress', docId), payload);
        }
        return true;
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path);
      }
    },
    [ensureSignedIn, progressDocs, sharedFamilyEmails]
  );

  const addNotebookEntry = useCallback(
    async (
      entry: Omit<NotebookEntry, 'id' | 'ownerId' | 'sharedEmails' | 'createdAt'>
    ): Promise<boolean> => {
      const activeUser = await ensureSignedIn();
      if (!activeUser || !activeUser.email) return false;
      const emailLower = activeUser.email.toLowerCase();
      const emails = Array.from(new Set([...sharedFamilyEmails, emailLower])).slice(0, 10);
      const payload: Omit<NotebookEntry, 'id'> = {
        ownerId: activeUser.uid,
        sharedEmails: emails,
        learnerId: entry.learnerId,
        stationId: entry.stationId.slice(0, 40),
        title: entry.title.trim().slice(0, 100),
        prediction: entry.prediction.trim().slice(0, 240),
        outcome: entry.outcome,
        reflection: entry.reflection.trim().slice(0, 320),
        circuitSummary: entry.circuitSummary.trim().slice(0, 320),
        createdAt: new Date().toISOString(),
      };
      try {
        await addDoc(collection(db, 'notebookEntries'), payload);
        return true;
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, 'notebookEntries');
      }
    },
    [ensureSignedIn, sharedFamilyEmails]
  );

  const recordHomeMission = useCallback(
    async (
      record: Omit<HomeMissionRecord, 'id' | 'ownerId' | 'sharedEmails' | 'completedAt'>
    ): Promise<boolean> => {
      const activeUser = await ensureSignedIn();
      if (!activeUser || !activeUser.email) return false;
      const emailLower = activeUser.email.toLowerCase();
      const emails = Array.from(new Set([...sharedFamilyEmails, emailLower])).slice(0, 10);
      const payload: Omit<HomeMissionRecord, 'id'> = {
        ownerId: activeUser.uid,
        sharedEmails: emails,
        missionKey: record.missionKey.slice(0, 50),
        learnerId: record.learnerId,
        completedBy: record.completedBy,
        notes: record.notes.trim().slice(0, 400),
        completedAt: new Date().toISOString(),
      };
      try {
        await addDoc(collection(db, 'homeMissions'), payload);
        return true;
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, 'homeMissions');
      }
    },
    [ensureSignedIn, sharedFamilyEmails]
  );

  const assignWeeklyMission = useCallback(
    async (
      mission: Omit<WeeklyMission, 'id' | 'ownerId' | 'sharedEmails' | 'status' | 'createdAt' | 'updatedAt'>
    ): Promise<boolean> => {
      const activeUser = await ensureSignedIn();
      if (!activeUser || !activeUser.email) return false;
      const emailLower = activeUser.email.toLowerCase();
      const emails = Array.from(new Set([...sharedFamilyEmails, emailLower])).slice(0, 10);
      const nowIso = new Date().toISOString();
      const payload: Omit<WeeklyMission, 'id'> = {
        ownerId: activeUser.uid,
        sharedEmails: emails,
        targetLearner: mission.targetLearner,
        title: mission.title.trim().slice(0, 100),
        instructions: mission.instructions.trim().slice(0, 320),
        stationId: mission.stationId.slice(0, 40),
        status: 'active',
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      try {
        await addDoc(collection(db, 'weeklyMissions'), payload);
        return true;
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, 'weeklyMissions');
      }
    },
    [ensureSignedIn, sharedFamilyEmails]
  );

  const toggleWeeklyMissionStatus = useCallback(
    async (mission: WeeklyMission): Promise<boolean> => {
      const activeUser = await ensureSignedIn();
      if (!activeUser || !mission.id) return false;
      const nextStatus = mission.status === 'active' ? 'done' : 'active';
      try {
        await updateDoc(doc(db, 'weeklyMissions', mission.id), {
          status: nextStatus,
          updatedAt: new Date().toISOString(),
        });
        return true;
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `weeklyMissions/${mission.id}`);
      }
    },
    [ensureSignedIn]
  );

  const addFamilyEmail = useCallback(
    async (rawEmail: string): Promise<boolean> => {
      const activeUser = await ensureSignedIn();
      if (!activeUser || !activeUser.email) return false;
      const cleanEmail = rawEmail.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) return false;

      const updatedEmails = Array.from(
        new Set([...sharedFamilyEmails, activeUser.email.toLowerCase(), cleanEmail])
      ).slice(0, 10);

      try {
        // Ensure all 3 learner progress docs exist for owner and carry updated sharedEmails
        for (const learnerId of ['tomas', 'manuel', 'gonzalo'] as LearnerId[]) {
          const existing = progressDocs.find(
            (d) => d.learnerId === learnerId && d.ownerId === activeUser.uid
          );
          if (existing?.id) {
            await updateDoc(doc(db, 'learnerProgress', existing.id), {
              sharedEmails: updatedEmails,
              updatedAt: new Date().toISOString(),
            });
          } else {
            const docId = `${activeUser.uid}_${learnerId}_${MODULE_ID}`;
            await setDoc(doc(db, 'learnerProgress', docId), {
              ...makeEmptyProgress(learnerId),
              ownerId: activeUser.uid,
              sharedEmails: updatedEmails,
              updatedAt: new Date().toISOString(),
            });
          }
        }
        // Update owner-owned missions & entries too
        for (const m of weeklyMissions.filter((x) => x.ownerId === activeUser.uid && x.id)) {
          await updateDoc(doc(db, 'weeklyMissions', m.id!), {
            sharedEmails: updatedEmails,
            updatedAt: new Date().toISOString(),
          });
        }
        for (const n of notebookEntries.filter((x) => x.ownerId === activeUser.uid && x.id)) {
          await updateDoc(doc(db, 'notebookEntries', n.id!), {
            sharedEmails: updatedEmails,
          });
        }
        for (const hm of homeMissions.filter((x) => x.ownerId === activeUser.uid && x.id)) {
          await updateDoc(doc(db, 'homeMissions', hm.id!), {
            sharedEmails: updatedEmails,
          });
        }
        return true;
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, 'learnerProgress');
      }
    },
    [ensureSignedIn, sharedFamilyEmails, progressDocs, weeklyMissions, notebookEntries, homeMissions]
  );

  return (
    <PortalContext.Provider
      value={{
        user,
        authReady,
        authBanner,
        clearAuthBanner: () => setAuthBanner(null),
        signIn,
        signOut,
        progressByLearner,
        notebookEntries,
        homeMissions,
        weeklyMissions,
        sharedFamilyEmails,
        completeStation,
        addNotebookEntry,
        recordHomeMission,
        assignWeeklyMission,
        toggleWeeklyMissionStatus,
        addFamilyEmail,
      }}
    >
      {children}
    </PortalContext.Provider>
  );
};

export function useFamilyPortal(): PortalContextValue {
  const ctx = useContext(PortalContext);
  if (!ctx) throw new Error('useFamilyPortal must be used inside FamilyPortalProvider');
  return ctx;
}

export type { TargetLearner, ParentId };
