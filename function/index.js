const functions = require("firebase-functions");
const express = require("express");
const cors = require("cors");
const axios = require("axios");

const app = express();
app.use(cors({ origin: true }));
app.use(express.json());

// Twilio WhatsApp credentials
const TWILIO_ACCOUNT_SID = "YOUR_TWILIO_SID";
const TWILIO_AUTH_TOKEN = "YOUR_TWILIO_AUTH_TOKEN";
const TWILIO_WHATSAPP_NUMBER = "whatsapp:+1234567890";

// Helper function to send WhatsApp
async function sendWhatsApp(to, message) {
  try {
    await axios.post(
      `https://api.twilio.com/2010-04-01/Accounts/${TWILIO_ACCOUNT_SID}/Messages.json`,
      new URLSearchParams({
        From: TWILIO_WHATSAPP_NUMBER,
        To: `whatsapp:${to}`,
        Body: message
      }),
      {
        auth: {
          username: TWILIO_ACCOUNT_SID,
          password: TWILIO_AUTH_TOKEN
        }
      }
    );
    console.log(`WhatsApp sent to ${to}`);
  } catch (error) {
    console.error("WhatsApp error:", error.response ? error.response.data : error.message);
  }
}

// Visitor WhatsApp
app.post("/sendVisitorWhatsApp", async (req, res) => {
  const { visitorName, visitorPhone } = req.body;
  const message = `Hi ${visitorName}, thank you for visiting DominionCity Global Church! We celebrate you today! 🙌`;
  await sendWhatsApp(visitorPhone, message);
  res.status(200).send({ success: true });
});

// Leader WhatsApp
app.post("/sendLeaderWhatsApp", async (req, res) => {
  const { leaderPhone, visitorName, visitorPhone } = req.body;
  const message = `New visitor assigned: ${visitorName} (${visitorPhone}). Please follow up.`;
  await sendWhatsApp(leaderPhone, message);
  res.status(200).send({ success: true });
});

// Visitor Follow-up WhatsApp
app.post("/sendVisitorFollowupWhatsApp", async (req, res) => {
  const { visitorPhone, message } = req.body;
  await sendWhatsApp(visitorPhone, message);
  res.status(200).send({ success: true });
});

exports.api = functions.https.onRequest(app);
