import { Router } from "express";
import { authController } from "./auth.controller";
import validateBody from "../../middleware/validate";
import { validateLogin, validateSignup } from "./auth.validation";

const router = Router();

// POST /api/v1/auth/signup
router.post("/signup", validateBody(validateSignup), authController.registerUser);

// POST /api/v1/auth/login
router.post("/login", validateBody(validateLogin), authController.loginUser);

export const authRoute = router;