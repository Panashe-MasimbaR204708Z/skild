import { initializeApp, getApps } from '@firebase/app'
import { getDataConnect } from '@firebase/data-connect'
import { connectorConfig } from '../dataconnect-generated'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: `${import.meta.env.oFIREBASE_PROJECT_ID}.firebaseapp.com`,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

export const app =
  getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0]

export const dataConnect = getDataConnect(app, connectorConfig)
