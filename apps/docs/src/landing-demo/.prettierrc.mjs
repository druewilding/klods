// The landing page shows the demo's code in a narrow pane, so its lines are
// shorter than the rest of klods'.
import shared from "eslint-config-plus-prettier/prettier" with { type: "json" };

export default { ...shared, printWidth: 72 };
