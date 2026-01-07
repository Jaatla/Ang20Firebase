const functions = require('firebase-functions');
const admin = require('firebase-admin');
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const serviceAccount = require('./valami-b0760-firebase-adminsdk-fbsvc-5d68ea5e08.json');
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
   databaseURL: "https://valami-b0760-default-rtdb.europe-west1.firebasedatabase.app"
});

const app = express();

app.use(cors({
  origin: '*'
}));

app.use(bodyParser.json());

const verifyToken = (req, res, next) => {
  const idToken = req.headers.authorization || '';

  admin
    .auth()
    .verifyIdToken(idToken)
    .then((decodedToken) => {
      req.user = decodedToken;
      next();
    })
    .catch((error) => {
      console.error('Hiba történt a token ellenőrzésekor:', error);
      res.sendStatus(401);
    });
};

const requireSuperAdmin = (req, res, next) => {
  // verifyToken már beállította: req.user
  if (req.user && req.user.superadmin === true) {
    return next();
  }
  return res.sendStatus(403);
};

app.post('/setCustomClaims', verifyToken, (req, res) => {
  const { uid, claims } = req.body;
  admin
    .auth()
    .setCustomUserClaims(uid, claims)
    .then(() => {
      console.log('Felhasználó claimsek sikeresen beállítva.');
      res.json({ message: 'OK' });
    })
    .catch((error) => {
      console.error('Hiba történt a felhasználó claimsek beállításakor:', error);
      res.sendStatus(500);
    });
});

app.get('/users', verifyToken, (req, res) => {
  admin
    .auth()
    .listUsers()
    .then(async (userRecords) => {
       const fullUsers = await Promise.all(
        userRecords.users.map(async (u) => {
          const full = await admin.auth().getUser(u.uid);
          return {
            uid: full.uid,
            email: full.email,
            displayName: full.displayName,
            claims: full.customClaims || {}
          };
        })
      );

      res.json(fullUsers);
    })
    .catch((error) => {
      console.error('Hiba történt a felhasználók lekérésekor:', error);
      res.sendStatus(500);
    });
});

app.get('/users/:uid/claims', verifyToken, (req, res) => {
  const { uid } = req.params;
  admin
    .auth()
    .getUser(uid)
    .then((userRecord) => {
      res.json(userRecord.customClaims);
    })
    .catch((error) => {
      console.error('Hiba történt a felhasználó lekérdezésekor:', error);
      res.sendStatus(500);
    });
});

exports.api = functions.https.onRequest(app);