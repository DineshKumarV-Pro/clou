
import { Router } from "express";
import {
  getWeather,
  compareWeather,
} from "../controllers/weather.controller";

const router = Router();

router.get("/", getWeather);
router.get("/compare", compareWeather);

export default router;
