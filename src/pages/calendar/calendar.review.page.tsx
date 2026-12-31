import ReviewForm from "@/components/calendar/ReviewForm";
import QueryLoadError from "@/components/QueryLoadError";
import FullScreenLoader from "@/components/FullScreenLoader";
import H1 from "@/components/layout/H1";
import H2 from "@/components/layout/H2";
import {
  useGetBeerQuery,
  useGetBeersWithReviewByCalendarAndUserQuery,
  useGetTodaysBeersQuery,
} from "@/redux/api/beerApi";
import { useGetCalendarQuery } from "@/redux/api/calendarApi";
import { useGetReviewByCalendarBeerAndReviewerQuery } from "@/redux/api/reviewApi";
import { useAppSelector } from "@/redux/hooks";
import { useTranslation } from "react-i18next";
import { useParams, useSearchParams } from "react-router";

const CalendarReviewPage = () => {
  const { t } = useTranslation();
  const { calendarId, beerId } = useParams();
  const [searchParams] = useSearchParams();
  const from = searchParams.get("from");
  const { currentUser } = useAppSelector((state) => state.authState);

  const { data: beer, refetch: refetchBeer, isError: isErrorBeer } = useGetBeerQuery(beerId ?? "", { skip: !beerId });
  const {
    data: calendar,
    refetch: refetchCalendar,
    isError: isErrorCalendar,
  } = useGetCalendarQuery(calendarId ?? "", { skip: !calendarId });
  const { refetch: refetchReviews } = useGetBeersWithReviewByCalendarAndUserQuery(
    { calendarId: calendarId ?? "", userId: currentUser?.id ?? "" },
    { skip: !calendarId || !currentUser },
  );
  const {
    data: review,
    refetch: refetchReview,
    isError: isErrorReview,
  } = useGetReviewByCalendarBeerAndReviewerQuery(
    {
      calendarId: calendarId ?? "",
      beerId: beerId ?? "",
      reviewerId: currentUser ? currentUser.id! : "",
    },
    { skip: !calendarId || !beerId || !currentUser },
  );
  const { refetch: refetchTodaysBeers } = useGetTodaysBeersQuery();

  const refresh = async () => {
    refetchBeer();
    refetchCalendar();
    refetchReview();
    refetchReviews();
    refetchTodaysBeers();
  };

  const failedBeerLoad = isErrorBeer && !beer;
  const failedCalendarLoad = isErrorCalendar && !calendar;
  const failedReviewLoad = isErrorReview && !review;
  if (failedBeerLoad || failedCalendarLoad || failedReviewLoad) {
    return (
      <QueryLoadError
        onRetry={() => {
          if (failedBeerLoad) void refetchBeer();
          if (failedCalendarLoad) void refetchCalendar();
          if (failedReviewLoad) void refetchReview();
        }}
      />
    );
  }

  if (!calendar || !review || !beer) {
    return <FullScreenLoader />;
  }

  return (
    <>
      <H1>{review.id ? t("pages.calendar.review.editvote") : t("pages.calendar.review.addvote")}</H1>
      <H2>{beer.name}</H2>
      <ReviewForm review={review} callback={refresh} from={from} />
    </>
  );
};
export default CalendarReviewPage;
