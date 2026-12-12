import { useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { firebaseAuth } from './firebase.js';
import { getComfySession } from './comfyCloudProxyClient.js';
import { resolveGenerationAccess, checkGenerationAccess } from './generationAccess.js';

const pending = new Map();
function probe(uid) {
  if (!pending.has(uid)) {
    const result = checkGenerationAccess(uid, getComfySession).finally(() => pending.delete(uid));
    pending.set(uid, result);
  }
  return pending.get(uid);
}

export function useGenerationAccess(options) {
  const [account, setAccount] = useState(() => ({ uid: firebaseAuth?.currentUser?.uid, canGenerate: null }));
  const managed = Boolean(options.usesServerProxy && !options.localAcceptance);
  useEffect(() => {
    if (!firebaseAuth) return;
    let revision = 0;
    const unsubscribe = onAuthStateChanged(firebaseAuth, async user => {
      const stamp = ++revision;
      const uid = user?.uid;
      setAccount({ uid, canGenerate: null });
      if (!uid || !managed) return;
      const canGenerate = await probe(uid);
      if (revision === stamp && firebaseAuth.currentUser?.uid === uid) setAccount({ uid, canGenerate });
    });
    return () => { revision++; unsubscribe(); };
  }, [managed]);
  return { ...account, ...resolveGenerationAccess({ ...options, ...account }) };
}
