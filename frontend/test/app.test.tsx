// @vitest-environment jsdom
import {
  render,
  screen,
  fireEvent,
  within,
  waitFor,
  cleanup,
} from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, test, expect, vi } from "vitest";
import App from "../src/App";
import { api, bindAccount } from "../src/services/api";
import { initial, type State, today } from "../src/data";
import { workspaceSchema } from "../../backend/src/models/validation";
let data: State, signedIn: boolean, revision: number;
const profile = {
  id: "test-account",
  name: "Learner",
  email: "learner@example.test",
  papers: false,
};
const show = (path = "/") =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
const heading = () =>
  screen.findByText("Good to see you, Learner.", {}, { timeout: 5000 });
const button = (name: string | RegExp) => screen.getByRole("button", { name });
const click = (name: string | RegExp) => fireEvent.click(button(name));
const saved = () =>
  waitFor(() => expect(screen.queryByText("Saved")).toBeTruthy(), {
    timeout: 4500,
  });
beforeEach(() => {
  data = initial("Learner", "2027-01-04");
  signedIn = true;
  revision = 0;
  bindAccount(null);
  window.scrollTo = vi.fn();
  Element.prototype.scrollIntoView = vi.fn();
  window.matchMedia = vi.fn().mockReturnValue({
    matches: false,
    addListener() {},
    removeListener() {},
    addEventListener() {},
    removeEventListener() {},
  });
  // Exercise the production Axios client, serialized writes and real backend schema in a DOM.
  // Actual MongoDB and HTTP operations run separately in backend/test.
  api.defaults.adapter = async (config) => {
    let body: unknown,
      status = 200;
    const path = config.url;
    if (path === "/auth/options") body = { register: true };
    else if (path === "/auth/me") {
      status = signedIn ? 200 : 401;
      body = signedIn ? { data: profile } : {};
    } else if (path === "/auth/register") {
      signedIn = true;
      body = { data: profile };
    } else if (path === "/auth/logout") {
      signedIn = false;
      body = { ok: true };
    } else if (path === "/workspace" && config.method === "get")
      body = { data, revision };
    else if (path === "/workspace" && config.method === "put") {
      expect(config.headers.get("X-StudyDesk-User")).toBe(profile.id);
      expect(config.headers.get("If-Match")).toBe(String(revision));
      data = workspaceSchema.parse(JSON.parse(config.data));
      revision++;
      body = { revision };
    } else throw Error("Unexpected API call " + path);
    return { config, data: body, status, statusText: "", headers: {} };
  };
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
test("A guest can register, open a clean plan and sign out", async () => {
  signedIn = false;
  show("/activities");
  fireEvent.click(await screen.findByText("Create account"));
  await screen.findByText("Create your study plan");
  fireEvent.change(screen.getByLabelText("Name"), {
    target: { value: "Learner" },
  });
  fireEvent.change(screen.getByLabelText("Email"), {
    target: { value: profile.email },
  });
  fireEvent.change(screen.getByLabelText(/Password/), {
    target: { value: "test-only-form-value" },
  });
  click("Create account");
  await heading();
  expect(screen.getByText("Dashboard എങ്ങനെ ഉപയോഗിക്കാം?")).toBeTruthy();
  fireEvent.click(
    within(screen.getByRole("navigation")).getByRole("button", {
      name: "Settings",
    }),
  );
  click("Sign out");
  expect(await screen.findByText("Welcome back")).toBeTruthy();
  expect(signedIn).toBe(false);
}, 16000);
test("Manual check, key point, review from personal flashcards, then reload", async () => {
  const rendered = show();
  await heading();
  fireEvent.click(screen.getAllByRole("checkbox")[0]);
  await saved();
  expect(data.tasks[0].status).toBe("Completed");
  click("Key Points");
  fireEvent.click(screen.getAllByRole("button", { name: "Add key point" })[0]);
  const modal = within(screen.getByRole("dialog"));
  fireEvent.change(modal.getByLabelText("Title"), {
    target: { value: "കുളച്ചൽ യുദ്ധം?" },
  });
  fireEvent.change(modal.getByLabelText("Key point"), {
    target: { value: "1741" },
  });
  fireEvent.click(modal.getByText("Save"));
  await saved();
  expect(data.points[0].content).toBe("1741");
  click("Activities");
  click(/My key points/);
  click("ഉത്തരം കാണാം");
  expect(screen.getByText("1741")).toBeTruthy();
  click("വീണ്ടും");
  await saved();
  expect(Object.values(data.activity!)[0].known).toBe(false);
  rendered.unmount();
  show("/activities");
  fireEvent.click(await screen.findByText("Review missed"));
  click("ഉത്തരം കാണാം");
  click("ഓർമയുണ്ട്");
  await saved();
  expect(Object.values(data.activity!)[0].known).toBe(true);
  expect(data.sessions).toHaveLength(0);
  expect(data.mocks).toHaveLength(0);
}, 20000);
test("Topic completion creates five spaced reviews and the running timer is saved", async () => {
  show();
  await heading();
  click("Subjects");
  fireEvent.click(screen.getByText("Kerala History"));
  const select = screen
    .getAllByRole("combobox")
    .find((e) => (e as HTMLSelectElement).value === "Not Started")!;
  fireEvent.change(select, { target: { value: "Completed" } });
  await saved();
  expect(data.revisions).toHaveLength(5);
  click("Overview");
  click("Start study timer");
  click("Start timer");
  await saved();
  expect(data.timer?.running).toBe(true);
  click("Pause");
  await saved();
  expect(data.timer?.running).toBe(false);
}, 20000);
test("Mock picks survive navigation, answers stay hidden and only an explicit save logs marks", async () => {
  const view = show();
  await heading();
  expect(view.container.querySelectorAll(".stats-grid")).toHaveLength(1);
  click("Study Planner");
  expect(view.container.querySelectorAll(".qs-strip,.stats-grid")).toHaveLength(
    0,
  );
  click("Mock Tests");
  click("Open set A");
  expect(view.container.querySelectorAll(".exam-entry")).toHaveLength(20);
  expect(view.container.querySelectorAll(".key-answer")).toHaveLength(0);
  const choices = view.container.querySelectorAll(".paper-choice");
  expect(choices).toHaveLength(80);
  fireEvent.click(choices[0]);
  fireEvent.click(choices[4]);
  click("Revision");
  expect(view.container.querySelectorAll(".stats-grid")).toHaveLength(0);
  click("Mock Tests");
  expect(
    view.container.querySelectorAll(".paper-choice[aria-pressed=true]"),
  ).toHaveLength(2);
  click("Finish paper");
  await saved();
  expect(view.container.querySelectorAll(".key-answer")).toHaveLength(20);
  expect(data.mocks).toHaveLength(0);
  expect(Object.values(data.activity!).filter((h) => !h.known)).toHaveLength(1);
  click("Record score");
  fireEvent.click(within(screen.getByRole("dialog")).getByText("Save"));
  await saved();
  expect(data.mocks[0]).toMatchObject({
    correct: 1,
    incorrect: 1,
    unattempted: 18,
    total: 20,
    title: "Practice set A",
  });
  click("Score log");
  expect(view.container.querySelectorAll(".mock-chart")).toHaveLength(1);
  expect(view.container.querySelectorAll(".stats-grid")).toHaveLength(0);
}, 22000);

test("Import, single-card type and verify, personal written and choice questions", async () => {
  const view = show();
  await heading();
  click("Key Points");
  fireEvent.click(screen.getByText("Import questions from notes"));
  const add = (text: string) => {
    fireEvent.change(screen.getByLabelText("Questions from notes"), {
      target: { value: text },
    });
    click("Import key points");
  };
  add("കുളച്ചൽ? | 1741 | യുദ്ധം | 1930 | 1931 | 1792\nകുളച്ചൽ? | duplicate");
  await saved();
  expect(data.points).toHaveLength(1);
  expect(data.points[0].cue).toBe("യുദ്ധം");
  click("Activities");
  fireEvent.change(screen.getByLabelText("Activity subject"), {
    target: { value: "mine" },
  });
  click(/Type it/);
  fireEvent.change(screen.getByLabelText("Your answer"), {
    target: { value: " 1741 " },
  });
  click("Check answer");
  click("ഫലം കാണാം");
  await saved();
  expect(data.activity!["point-" + data.points[0].id].known).toBe(true);
  click("All activities");
  click(/True or false/);
  const answer = view.container.querySelector(".proposed")?.textContent;
  click(answer === "1741" ? "ശരി" : "തെറ്റ്");
  click("ഫലം കാണാം");
  await saved();
  expect(data.activity!["point-" + data.points[0].id].attempts).toBe(2);
  click("Key Points");
  fireEvent.click(screen.getByText("Import questions from notes"));
  add("രണ്ടാമത്തെ ചോദ്യം | രണ്ട്");
  await saved();
  click("Mock Tests");
  fireEvent.change(screen.getByLabelText("Question source"), {
    target: { value: "My notes & mistakes" },
  });
  click("Make paper");
  expect(view.container.querySelectorAll(".exam-entry")).toHaveLength(2);
  expect(view.container.querySelectorAll(".paper-choice")).toHaveLength(4);
  expect(view.container.querySelectorAll(".written-line")).toHaveLength(1);
  click("Finish paper");
  click("Remembered");
  await saved();
  expect(data.mocks).toHaveLength(0);
  expect(Object.keys(data.activity!)).toHaveLength(2);
}, 24000);

test("Memory flip allows a retry and remembers the original miss", async () => {
  data.points = [
    { id: "x", title: "First?", subject: "General", content: "One" },
    { id: "y", title: "Second?", subject: "General", content: "Two" },
  ];
  const view = show();
  await heading();
  click("Activities");
  fireEvent.change(screen.getByLabelText("Activity subject"), {
    target: { value: "mine" },
  });
  click(/Memory flip/);
  const rows = [...view.container.querySelectorAll(".memory-board .qs-pair")];
  const first = rows[0].children[0].textContent === "First?" ? "One" : "Two";
  const slot = rows[0].children[1].textContent === first ? 1 : 2;
  click("Hide cards");
  expect(
    view.container.querySelector(".memory-board")?.textContent,
  ).not.toContain("First?");
  click("Question 1");
  click("Answer " + (3 - slot));
  click("Try another pair");
  click("Question 1");
  click("Answer " + slot);
  click("Answer " + (3 - slot));
  click("Question 2");
  click("ഫലം കാണാം");
  await saved();
  expect(Object.values(data.activity!).filter((h) => !h.known)).toHaveLength(1);
  expect(Object.values(data.activity!).filter((h) => h.known)).toHaveLength(1);
}, 16000);
