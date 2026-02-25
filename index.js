const express = require("express");
const cors = require("cors");
const { createClient } = require("@supabase/supabase-js");

const app = express();
app.use(cors());
app.use(express.json());

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE
);

app.post("/validate", async (req, res) => {
  const { key, hwid } = req.body;

  const { data: license } = await supabase
    .from("licenses")
    .select("*")
    .eq("license_key", key)
    .single();

  if (!license)
    return res.json({ success: false, message: "Invalid key" });

  if (license.expires_at && new Date(license.expires_at) < new Date())
    return res.json({ success: false, message: "Expired" });

  if (!license.is_used) {
    await supabase
      .from("licenses")
      .update({ is_used: true, hwid: hwid })
      .eq("license_key", key);

    return res.json({ success: true });
  }

  if (license.hwid === hwid)
    return res.json({ success: true });

  return res.json({ success: false, message: "Already used" });
});

app.get("/", (req, res) => {
  res.send("License API working");
});

app.listen(3000, () => {
  console.log("Server started");
});