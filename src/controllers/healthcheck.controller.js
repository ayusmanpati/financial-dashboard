import { ApiResponse } from "../utils/api-response.js";

const healthcheck = (req, res) => {
  return res
    .status(200)
    .json(new ApiResponse(200, { status: "ok" }, "Healthcheck passed."));
};

export { healthcheck };
