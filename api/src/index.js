"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fs_1 = __importDefault(require("fs"));
const yaml_1 = __importDefault(require("yaml"));
const swagger_ui_express_1 = __importDefault(require("swagger-ui-express"));
const express_1 = __importDefault(require("express"));
const app = (0, express_1.default)();
const router = express_1.default.Router();
router.get("/products", (req, res) => {
    res.json([
        { id: 1, name: "Product A" },
        { id: 2, name: "Product B" },
    ]);
});
app.use("/api", router);
app.get("/health", (req, res) => {
    res.json({ status: "ok" });
});
const openapi = yaml_1.default.parse(fs_1.default.readFileSync("openapi.yaml", "utf8"));
app.use("/api/docs", swagger_ui_express_1.default.serve, swagger_ui_express_1.default.setup(openapi));
app.listen(3000, () => {
    console.log("Server is running on port 3000");
});
//# sourceMappingURL=index.js.map