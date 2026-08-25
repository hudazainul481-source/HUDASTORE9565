const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const required = [
  "customer/index.html",
  "customer/login.html",
  "customer/register.html",
  "customer/order.html",
  "customer/history.html",
  "customer/profile.html",
  "admin/index.html",
  "admin/orders.html",
  "admin/customers.html",
  "admin/services.html",
  "admin/settings.html",
  "admin/business.html",
  "admin/notifications.html",
  "shared/js/core.js",
  "desktop/main.js",
  "android/README.md",
  "firebase/firebase.json",
  "README.md"
];

const missing = required.filter((file) => !fs.existsSync(path.join(root, file)));
if (missing.length) {
  console.error(`Missing required files:\n${missing.join("\n")}`);
  process.exit(1);
}

function walk(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const absolute = path.join(directory, entry.name);
    return entry.isDirectory() ? walk(absolute) : [absolute];
  });
}

const scripts = walk(root).filter(
  (file) => file.endsWith(".js") && !file.includes(`${path.sep}node_modules${path.sep}`)
);
for (const script of scripts) {
  const source = fs.readFileSync(script, "utf8");
  try {
    new Function(source);
  } catch (error) {
    console.error(`Syntax error in ${path.relative(root, script)}:\n${error.message}`);
    process.exit(1);
  }
}

console.log(`VELORA check passed: ${required.length} required files, ${scripts.length} scripts.`);
