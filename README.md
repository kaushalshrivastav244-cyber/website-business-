# React + Vite

## Run the website

Run both the frontend and backend from one terminal:

```powershell
npm start
```

This starts the API on `http://localhost:5000`, the Vite site on `http://127.0.0.1:5173`, and opens the website in your default browser.

## Customer email OTP login

Copy `.env.example` values into `.env`. Configure your Gmail account as the SMTP sender; customers enter their own email address and receive the OTP there:

```dotenv
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-sender-gmail@gmail.com
SMTP_PASS=your_16_char_google_app_password
EMAIL_FROM="Your Store <your-sender-gmail@gmail.com>"
```

Use a Google **App Password**, not the normal Gmail password. `SMTP_USER` is the sender account; the OTP is sent to the customer's submitted email address. Restart the terminal launcher after changing `.env`.

Customer email verification uses a cryptographically generated 6-digit OTP. The backend stores only an HMAC hash in SQLite and expires the OTP after 5 minutes. Each active OTP allows up to 5 resends. Three incorrect OTP attempts lock that email from login for 1 hour; the lockout is stored in SQLite and cannot be bypassed by requesting another OTP. A successful verification creates the customer account and logs the customer in. Set `OTP_HASH_SECRET` to a separate long random secret; if omitted, `JWT_SECRET` is used for OTP hashing.

## Razorpay payments

Set the Razorpay credentials in `.env` and restart the backend:

```dotenv
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
```

Use Razorpay test credentials while testing. The backend calculates the order amount from its product catalog, creates the Razorpay order, and verifies the returned payment signature before saving a paid order. Keep the key secret on the server; do not use a `VITE_` variable for it.

For automatic confirmation, configure a Razorpay webhook for `payment.captured` pointing to `https://your-domain/api/webhooks/razorpay`. Put the webhook secret generated in the Razorpay Dashboard in `RAZORPAY_WEBHOOK_SECRET` in `.env` (it is separate from the API key secret), then restart the backend. The endpoint checks the signature over the raw request body and confirms only a matching stored order, amount, and currency. A local `localhost` URL is not reachable by Razorpay.

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.
