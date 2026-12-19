import { beforeEach, describe, expect, it, vi } from "vitest";
import { LegalPage } from "./LegalPage";

const hooks = vi.hoisted(() => ({
    state: [] as unknown[],
    position: 0,
    keys: [] as unknown[],
}));
vi.mock("react", async (importOriginal) => ({
    ...(await importOriginal<typeof import("react")>()),
    useEffect: () => {},
    useState: (initial: unknown) => {
        const index = hooks.position++;
        if (!(index in hooks.state)) hooks.state[index] = initial;
        return [
            hooks.state[index],
            (next: unknown) => {
                hooks.state[index] =
                    typeof next === "function"
                        ? (next as (value: unknown) => unknown)(
                              hooks.state[index],
                          )
                        : next;
            },
        ];
    },
}));
vi.mock("@tanstack/react-router", () => ({
    useLocation: () => "",
}));
vi.mock("../../data/useAsync", () => ({
    useAsync: (
        _load: unknown,
        _initial: unknown,
        options: { key: unknown },
    ) => {
        hooks.keys.push(options.key);
        return { data: null, loading: false, failed: true };
    },
}));

const render = () => {
    hooks.position = 0;
    return LegalPage({
        markdownPath: "/legal/PRIVACY_POLICY.md",
        errorLabel: "privacy policy",
    });
};

beforeEach(() => {
    hooks.state = [];
    hooks.keys = [];
});

describe("legal page failure", () => {
    it("offers a retry that refetches the document", () => {
        const failure = render().props.children;
        const [, retry] = failure.props.children;
        expect(retry.props.children).toBe("Try again");
        retry.props.onClick();
        render();
        expect(hooks.keys).toEqual([0, 1]);
    });
});
