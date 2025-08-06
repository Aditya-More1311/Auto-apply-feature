const express = require("express");
const puppeteer = require("puppeteer");
const bodyParser = require("body-parser");

const app = express();
app.use(bodyParser.json());

app.post("/apply", async (req, res) => {
  const { applyLink, user, resumeURL } = req.body;

  try {
    const browser = await puppeteer.launch({ headless: true, args: ["--no-sandbox", "--disable-setuid-sandbox"] });
    const page = await browser.newPage();
    await page.goto(applyLink, { waitUntil: "networkidle2" });

    // Example logic (will differ per job site)
    await page.type("input[name='name']", user.name);
    await page.type("input[name='email']", user.email);
    await page.type("input[name='phone']", user.phone);

    // Upload resume (assumes <input type="file"> exists)
    const inputUploadHandle = await page.$("input[type='file']");
    if (inputUploadHandle) {
      await inputUploadHandle.uploadFile("/app/resume.pdf");
    }

    await page.click("button[type='submit']");

    await browser.close();
    res.json({ status: "success", message: "Job applied!" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: "error", error: error.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
