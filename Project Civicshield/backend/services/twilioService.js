const twilio = require('twilio');

let client = null;
let verifyServiceSid = null;

// Initialize Twilio client
function getClient() {
  if (!client) {
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    verifyServiceSid = process.env.TWILIO_VERIFY_SERVICE_SID;

    if (!accountSid || !authToken || !verifyServiceSid) {
      throw new Error('Twilio credentials are not configured in your .env file.');
    }

    client = twilio(accountSid, authToken);
  }
  return client;
}

/**
 * Send OTP to phone number via Twilio Verify
 */
async function sendOTP(phoneNumber) {
  if (!phoneNumber) throw new Error('Phone number is required for OTP.');
  phoneNumber = String(phoneNumber).trim();
  if (!phoneNumber.startsWith('+')) {
    if (phoneNumber.length === 10) {
      phoneNumber = '+91' + phoneNumber;
    } else {
      phoneNumber = '+' + phoneNumber;
    }
  }

  // Early bypass check to avoid hitting Twilio servers entirely
  if (process.env.ALLOW_OTP_BYPASS === 'true') {
    console.log(`🔑 [CivicShield] OTP Bypass activated for ${phoneNumber} (ALLOW_OTP_BYPASS is true).`);
    return {
      success: true,
      testMode: true,
      message: `OTP sent via local channel. (Use code: 123456)`,
      testOTP: '123456',
    };
  }

  try {
    const twilioClient = getClient();
    await twilioClient.verify.v2
      .services(verifyServiceSid)
      .verifications.create({
        to: phoneNumber,
        channel: 'sms',
      });

    return { success: true, testMode: false, message: `OTP sent to ${phoneNumber}` };
  } catch (error) {
    console.error('Twilio sendOTP error:', error.message);
    throw new Error(`Failed to send OTP via Twilio: ${error.message}`);
  }
}

/**
 * Verify OTP code
 */
async function verifyOTP(phoneNumber, code) {
  if (!phoneNumber) throw new Error('Phone number is required for OTP verification.');
  if (!code) return { success: false, valid: false, message: 'OTP code is required.' };

  phoneNumber = String(phoneNumber).trim();
  if (!phoneNumber.startsWith('+')) {
    if (phoneNumber.length === 10) {
      phoneNumber = '+91' + phoneNumber;
    } else {
      phoneNumber = '+' + phoneNumber;
    }
  }
  code = String(code).trim();

  // Allow bypass ONLY if explicitly enabled in the environment for testing
  if (code === '123456' && process.env.ALLOW_OTP_BYPASS === 'true') {
    console.log(`🔑 [CivicShield] OTP Bypass accepted for ${phoneNumber} (ALLOW_OTP_BYPASS is true).`);
    return { success: true, valid: true };
  }

  const twilioClient = getClient();

  try {
    const result = await twilioClient.verify.v2
      .services(verifyServiceSid)
      .verificationChecks.create({
        to: phoneNumber,
        code,
      });

    return {
      success: true,
      valid: result.status === 'approved',
    };
  } catch (error) {
    console.error('Twilio verifyOTP error:', error.message);
    throw new Error(`OTP verification failed: ${error.message}`);
  }
}

module.exports = { sendOTP, verifyOTP };

