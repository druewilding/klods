// The landing page's demo: a little git client, made only of klods pieces.
//
// The landing page shows this file's outermost div being put together a
// piece at a time, and runs each version of it to build the demo. So it has
// to stay plain JavaScript, with no types and no consts, and each piece that
// appears on its own is an item in an array, on lines of its own. It runs
// with the builders in `builders`, so add any new one there too.
import {
  badge,
  button,
  div,
  downloadIcon,
  folderIcon,
  input,
  list,
  listItem,
  stack,
  statusBar,
  statusBarItem,
  strong,
  toolbar,
  toolbarButton,
  uploadIcon,
} from "klods-js";

export const demoApp = () =>
  div([
    toolbar([
      toolbarButton({ icon: folderIcon(), label: "Open" }),
      toolbarButton({ icon: downloadIcon(), label: "Pull", count: 3 }),
      toolbarButton({ icon: uploadIcon(), label: "Push" }),
    ]),
    stack({ gap: 4 }, [
      strong("Changes"),
      list([
        listItem({ trail: badge("Changed") }, "src/bricks.ts"),
        listItem({ trail: badge("Added") }, "src/wall.ts"),
      ]),
      input({ placeholder: "Commit message" }),
      button({ variant: "primary" }, "Commit"),
    ]),
    statusBar([
      statusBarItem({ grow: true }, "Pulled 3 commits"),
      statusBarItem("main"),
    ]),
  ]);

/** The builders the demo's code uses, which the landing page runs it with. */
export const builders = {
  badge,
  button,
  div,
  downloadIcon,
  folderIcon,
  input,
  list,
  listItem,
  stack,
  statusBar,
  statusBarItem,
  strong,
  toolbar,
  toolbarButton,
  uploadIcon,
};
