# Testing Apple Passwords (iCloud Passwords) in Brick

Brick doesn't store passwords. People who keep theirs in Apple's Passwords app use Apple's **iCloud Passwords**
extension for Chrome, so it has to work in Brick. This is a hands-on test: it needs a person at the Mac to install
the extension and approve the pairing code. Brick never sees a password or code.

## Result (build 126, 2026-11-25): iCloud Passwords can't work in Brick

The extension installs, and clicking its icon opens its popup. The popup then says iCloud Passwords "couldn't connect
to a helper application on your Mac". Linking Apple's registration file into Brick's own folder (step 7) makes Brick
start Apple's helper, but macOS kills the helper at once: the system log shows `AMFI: Launch Constraint Violation`,
and the helper's crash report says `SIGKILL (Code Signature Invalid)`, parent process Brick. Apple only lets browsers
it recognises start the helper, so no file or setting in Brick can fix it. Use 1Password or Bitwarden in Brick instead
(their extensions don't need a helper app), and remove the link from step 7 if you made it:

```bash
rm "$HOME/Library/Application Support/Brick/Chromium/NativeMessagingHosts/com.apple.passwordmanager.json"
```

The steps below are kept for re-testing on a later macOS.

## How the extension works, and why it might not work in Brick

The extension doesn't hold passwords. It talks to a helper app built into macOS
(`PasswordManagerBrowserExtensionHelper`) through Chrome's *native messaging*. A browser finds the helper through a small
registration file. macOS installs that file only in Google Chrome's folder:

```
/Library/Google/Chrome/NativeMessagingHosts/com.apple.passwordmanager.json
```

Brick runs on its own Chromium build, not on Google Chrome. Chromium looks in `/Library/Application Support/Chromium/NativeMessagingHosts`
and in the browser's own data folder, `<Brick's data>/Chromium/NativeMessagingHosts`. So the most likely failure is that
the extension installs but can't reach the helper. Steps 6 and 7 test exactly that.

## Before you start

- Use the current build: `scripts/bundle.sh`, which makes `build/Brick.app`. 
- Test with a throwaway profile, so your real Brick data isn't touched. Steps 1 and 7 use one under `build/smoke/`.
- Quit any test copy of Brick before starting another. Your own Brick in /Applications can stay open.
- The Passwords app needs at least one saved login to fill, for a site with a simple login form. A site you
  already have a saved login for is easiest.

## Steps

1. **Launch a test copy with a throwaway profile**, from the repository folder:

   ```bash
   mkdir -p build/smoke/icloud-passwords && BRICK_SUPPORT_DIR="$PWD/build/smoke/icloud-passwords" build/Brick.app/Contents/MacOS/Brick
   ```

   The Terminal shows Brick's log. Leave it open.

2. **Install the extension.** In the test copy, open the Chrome Web Store page for
   [iCloud Passwords](https://chromewebstore.google.com/detail/icloud-passwords/pejdijmoenmkgeppbflobdenhhabjlaj)
   and click **Add to Brick**, then **Add extension**.
   - Expected: the iCloud Passwords icon appears with the extension buttons in the sidebar's address bar (pin it from
     the Extensions button if it doesn't).
   - Note if the install fails or the icon never appears.

3. **Open the extension.** Click its icon.
   - Expected, if it reaches macOS: a popup asking for a 6-digit verification code, while macOS shows the code in a
     notification or a small window. Type the code. The popup then says it's set up.
   - Likely failure: the popup says it can't connect, or asks you to set up iCloud Passwords or update macOS, and no
     code ever appears. If so, note the exact wording and go to step 6.

4. **Fill a login.** Open a site you have a saved login for and click into its username field.
   - Expected: the iCloud Passwords key icon in the field, or suggestions from the extension's popup. Choosing one fills
     the username and password.
   - Note whether the fill works, and whether it works in a split pane and in Peek too.

5. **Save a new login (optional).** Sign up or sign in somewhere with a login that isn't saved yet.
   - Expected: the extension offers to save it in Passwords. Brick itself must **not** offer to save a password: its
     own password saving is turned off.

6. **If step 3 failed: check what Brick sees.** In Terminal (a second window), list the folders a Chromium browser
   searches:

   ```bash
   ls -l "/Library/Google/Chrome/NativeMessagingHosts" "/Library/Application Support/Chromium/NativeMessagingHosts" "$PWD/build/smoke/icloud-passwords/Chromium/NativeMessagingHosts"
   ```

   Expected: Apple's `com.apple.passwordmanager.json` is only in the first (Google Chrome's) folder, which Brick doesn't search.

7. **If step 3 failed: try Brick's own folder.** Quit the test copy (Brick › Quit Brick), link Apple's registration file
   into the throwaway profile's Chromium folder, and start it again:

   ```bash
   mkdir -p "$PWD/build/smoke/icloud-passwords/Chromium/NativeMessagingHosts" && ln -sf /Library/Google/Chrome/NativeMessagingHosts/com.apple.passwordmanager.json "$PWD/build/smoke/icloud-passwords/Chromium/NativeMessagingHosts/"
   ```

   ```bash
   BRICK_SUPPORT_DIR="$PWD/build/smoke/icloud-passwords" build/Brick.app/Contents/MacOS/Brick
   ```

   Repeat steps 3 and 4.
   - If it works now: the folder was the only problem. Brick can fix it for everyone by placing that link itself at launch.
   - If it still fails: Apple's helper may refuse to talk to browsers it doesn't recognize. Note the popup's wording and
     any line in the Terminal log mentioning `native` or `passwordmanager`.

8. **Clean up.** Quit the test copy. Delete the throwaway profile if you like:

   ```bash
   rm -rf build/smoke/icloud-passwords
   ```

## What to send back

- Did the extension install, and does its icon show in the sidebar? (step 2)
- Did the verification code appear, and did pairing finish? The exact popup text if not. (step 3)
- Did filling work in a normal tab, a split pane and Peek? (step 4)
- Did Brick itself ever offer to save a password? It shouldn't. (step 5)
- If step 3 failed: did step 7 fix it?
