import * as functions from "firebase-functions/v1"; // Explicitly import v1
import * as admin from "firebase-admin";

admin.initializeApp();

// Using the 1st Gen v1 trigger specifically
export const addAuthenticatedRole = functions.auth.user().onCreate(async (user) => {
  const uid = user.uid;
  
  // Assign the custom claim
  await admin.auth().setCustomUserClaims(uid, { role: "authenticated" });
  
  console.log(`Role 'authenticated' assigned to user: ${uid}`);
});