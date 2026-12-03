import {
  selectIngredientsStatus,
  selectIngredientsError,
} from '@selectors/ingredientsSelectors';
import { selectFeed } from '@selectors/ordersSelectors';
import { fetchFeed } from '@slices/feedSlice';
import { fetchIngredients } from '@slices/ingredientsSlice';
import { Preloader } from '@ui';
import { FeedUI } from '@ui-pages';
import { useEffect } from 'react';

import { ORDERS_REFRESH_INTERVAL_MS } from '@services/ordersConfig';
import { useDispatch, useSelector } from '@services/store';

export const Feed = (): React.JSX.Element => {
  const dispatch = useDispatch();
  const feed = useSelector(selectFeed);
  const ingredientsStatus = useSelector(selectIngredientsStatus);
  const ingredientsError = useSelector(selectIngredientsError);

  useEffect(() => {
    void dispatch(fetchFeed());

    const intervalId = window.setInterval(() => {
      void dispatch(fetchFeed());
    }, ORDERS_REFRESH_INTERVAL_MS);

    return (): void => {
      window.clearInterval(intervalId);
    };
  }, [dispatch]);

  const handleGetFeeds = (): void => {
    if (ingredientsStatus === 'failed') {
      void dispatch(fetchIngredients());
    }
    void dispatch(fetchFeed());
  };

  const error = ingredientsStatus === 'failed' ? ingredientsError : feed.error;

  if (ingredientsStatus === 'failed' || (!feed.hasLoaded && error)) {
    return (
      <main>
        <p role="alert" className="text text_type_main-default mb-4">
          {error}
        </p>
        <button type="button" onClick={handleGetFeeds}>
          Повторить запрос
        </button>
      </main>
    );
  }

  if (
    !feed.hasLoaded ||
    ingredientsStatus === 'idle' ||
    ingredientsStatus === 'loading'
  ) {
    return <Preloader />;
  }

  return (
    <>
      {feed.error && (
        <p role="alert" className="text text_type_main-default">
          {feed.error}
        </p>
      )}
      <FeedUI orders={feed.orders} handleGetFeeds={handleGetFeeds} />
    </>
  );
};
