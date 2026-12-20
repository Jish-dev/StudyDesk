# StudyDesk MERN

**Windows / VS Code**

1. For an upgrade, see **Updating a previous installation** in README first. Unzip the entire folder. Open **StudyDesk** in VS Code. The right folder contains both `frontend` and `backend` and a top-level `package.json`.
2. Install Node.js 24 with npm. Open Terminal in VS Code. On Windows, Command Prompt works if PowerShell restricts npm scripts.
3. Run these once from the top-level folder.

```sh
npm run setup
npm run dev
```

4. Open **http://localhost:5175** and choose **Create account**. Enter your name, email, a new password and the date you want your 154-day study plan to start. The first launch downloads the local MongoDB binary.
5. **Mock Tests → Practice papers → Practice set A** തുറക്കൂ. 20 ചോദ്യങ്ങൾക്കു ശേഷം **Finish paper** അമർത്തൂ. **Record score → Save** വഴി മാർക്ക് സൂക്ഷിക്കൂ.
6. **Activities → Review missed** വഴി തെറ്റിയവ വീണ്ടും പഠിക്കൂ. **Memory flip** ൽ കാർഡുകൾ നോക്കി അവയുടെ സ്ഥാനം ഓർത്തുവെക്കൂ. **Hide cards** അമർത്തി ചേരുന്ന ചോദ്യവും ഉത്തരവും കണ്ടെത്തൂ.
7. **Key Points → Import questions from notes** വഴി സ്വന്തം നോട്ടുകൾ ചേർക്കാം. ഓരോ വരിയിലും `ചോദ്യം | ഉത്തരം` എന്ന് എഴുതൂ. **Mock Tests → Build a paper → My notes & mistakes** വഴി പരിശീലിക്കാം.

**വീണ്ടും തുറക്കാൻ** അതേ ഫോൾഡറിൽ `npm run dev` മാത്രം മതി. സ്‌റ്റോപ്പ് ചെയ്യാൻ Ctrl+C അമർത്തൂ. പഠന പുരോഗതി `backend/.local-db` ൽ ഉണ്ടാകും. ഫോൾഡർ കളയുന്നതിനു മുൻപ് Settings ൽ Export JSON ഉപയോഗിക്കൂ.

**To use the included PDFs** see README → PDF access. They are restricted by default. All accounts can use the 100 practice questions and two new printable PDFs. The original papers have a separate permission setting.

**To let friends use the app** deploy the MERN project using README → Deployment. Give friends the deployed web address. Each person registers separately. Localhost works on the computer running the app. Keep this source archive private because it includes the original PDF material.

