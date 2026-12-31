import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import CalendarReviewPage from "../src/pages/calendar/calendar.review.page";

const { beerQuery, calendarQuery, reviewQuery, refetchOther } = vi.hoisted(() => ({
  beerQuery: {
    data: undefined as { name: string } | undefined,
    isError: true,
    refetch: vi.fn<() => void>(),
  },
  calendarQuery: {
    data: { name: "Julekalender" },
    isError: false,
    refetch: vi.fn<() => void>(),
  },
  reviewQuery: {
    data: undefined as { id: string } | undefined,
    isError: true,
    refetch: vi.fn<() => void>(),
  },
  refetchOther: vi.fn<() => void>(),
}));

vi.mock("@/redux/api/beerApi", () => ({
  useGetBeerQuery: () => beerQuery,
  useGetBeersWithReviewByCalendarAndUserQuery: () => ({ refetch: refetchOther }),
  useGetTodaysBeersQuery: () => ({ refetch: refetchOther }),
}));
vi.mock("@/redux/api/calendarApi", () => ({ useGetCalendarQuery: () => calendarQuery }));
vi.mock("@/redux/api/reviewApi", () => ({ useGetReviewByCalendarBeerAndReviewerQuery: () => reviewQuery }));
vi.mock("@/redux/hooks", () => ({ useAppSelector: () => ({ currentUser: { id: "user-1" } }) }));
vi.mock("react-router", () => ({
  useParams: () => ({ calendarId: "calendar-1", beerId: "beer-1" }),
  useSearchParams: () => [new URLSearchParams()],
}));
vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock("@/components/calendar/ReviewForm", () => ({ default: () => <form aria-label="Review" /> }));

afterEach(cleanup);

it("shows a load error, retries failed queries only and displays the form after recovery", () => {
  const { rerender } = render(<CalendarReviewPage />);

  expect(screen.getByRole("alert").textContent).toBe("queryLoadError.message");
  fireEvent.click(screen.getByRole("button", { name: "queryLoadError.retry" }));
  expect(beerQuery.refetch).toHaveBeenCalledOnce();
  expect(reviewQuery.refetch).toHaveBeenCalledOnce();
  expect(calendarQuery.refetch).not.toHaveBeenCalled();
  expect(refetchOther).not.toHaveBeenCalled();

  beerQuery.isError = false;
  reviewQuery.isError = false;
  beerQuery.data = { name: "Stout" };
  reviewQuery.data = { id: "review-1" };
  rerender(<CalendarReviewPage />);
  expect(screen.queryByRole("alert")).toBeNull();
  expect(screen.getByRole("form", { name: "Review" })).toBeTruthy();
});
