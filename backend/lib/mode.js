// `node server.js --dev` (used by `npm run dev` in the project root) runs the website from source
// with live reload on the same port. Must be imported right after dotenv, before anything else.
export const DEV = process.argv.includes('--dev');
if (DEV) {
  process.env.NODE_ENV = 'development';
  process.env.RV_DEV = '1';
}
