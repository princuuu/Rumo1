const admin = require('firebase-admin');
const { getAuth } = require('firebase-admin/auth');
const serviceAccount = require('./serviceAccountKey.json');

admin.initializeApp({
  credential: admin.cert(serviceAccount)
});

getAuth().listUsers()
  .then((result) => {
    console.log(result.users);
  })
  .catch((err) => {
    console.error('Error listing users:', err);
  });