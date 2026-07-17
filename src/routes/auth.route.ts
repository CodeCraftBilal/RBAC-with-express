import express from "express";
import { protectedRoute, refreshToken, signin, signup, logout, logoutAll, adRoute } from "../controllers/auth.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { authenticateRefreshToken } from "../middlewares/refresh.middleware.js";
import { authorize } from "../middlewares/role.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { registerSchema } from "../validators/auth.validator.js";

const router = express.Router()

router.get('/protected', authenticate, protectedRoute)
router.post('/adroute', authenticate, authorize("admin"), adRoute)
router.post('/signup', validate(registerSchema) ,signup)
router.post('/signin', signin)
router.post('/refresh', authenticateRefreshToken ,refreshToken)
router.post('/logout', authenticateRefreshToken, logout)
router.post('/logout-all', authenticate, logoutAll)

export default router;