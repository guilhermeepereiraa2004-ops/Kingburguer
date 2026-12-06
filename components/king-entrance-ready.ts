'use client';

import {createContext} from 'react';

// The catalog can fetch immediately and commit its first grid update after the landing.
export const KingEntranceReady = createContext<Promise<void> | undefined>(undefined);
