import { Router } from "express";
import { generateCaptcha } from "../lib/captcha.js";

const router = Router();

router.get("/captcha/challenge", (_req, res) => {
  res.json(generateCaptcha());
});

export default router;
