const fs = require('fs');
const https = require('https');
const app = require('./app');

const sslOptions = {
  key: fs.readFileSync('./config/ssl/key.pem'),
  cert: fs.readFileSync('./config/ssl/cert.pem')
};

https.createServer(sslOptions, app).listen(3000, () => {
  console.log("Secure server running at https://localhost:3000");
});
