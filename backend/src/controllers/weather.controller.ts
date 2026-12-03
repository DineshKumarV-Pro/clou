
import type { Request, Response } from "express";
import {
  getWeatherDashboard,
  compareWeatherProviders,
} from "../services/weather.service";

export async function getWeather(req: Request, res: Response) {
  try {
    const city = String(req.query.city || "").trim();

    if (!city) {
      return res.status(400).json({
        success: false,
        message: "Please provide a city name.",
      });
    }

    const data = await getWeatherDashboard(city);

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    console.error("Weather controller error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve weather data.",
    });
  }
}

export async function compareWeather(req: Request, res: Response) {
  try {
    const city = String(req.query.city || "").trim();

    if (!city) {
      return res.status(400).json({
        success: false,
        message: "Please provide a city name.",
      });
    }

    const data = await compareWeatherProviders(city);

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    console.error("Provider comparison error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to compare weather providers.",
    });
  }
}
