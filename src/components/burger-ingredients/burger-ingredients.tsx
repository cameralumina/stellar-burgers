import {
  selectIngredients,
  selectIngredientsError,
  selectIngredientsStatus,
} from '@selectors/ingredientsSelectors';
import { fetchIngredients } from '@slices/ingredientsSlice';
import { BurgerIngredientsUI, Preloader } from '@ui';
import { useMemo, useState, useRef, useEffect } from 'react';
import { useInView } from 'react-intersection-observer';

import { useDispatch, useSelector } from '@services/store';

import type { TTabMode } from '@utils-types';

export const BurgerIngredients = (): React.JSX.Element => {
  const dispatch = useDispatch();
  const ingredients = useSelector(selectIngredients);
  const ingredientsStatus = useSelector(selectIngredientsStatus);
  const ingredientsError = useSelector(selectIngredientsError);

  const [currentTab, setCurrentTab] = useState<TTabMode>('bun');

  const titleBunRef = useRef<HTMLHeadingElement>(null);
  const titleMainRef = useRef<HTMLHeadingElement>(null);
  const titleSaucesRef = useRef<HTMLHeadingElement>(null);

  const [bunsRef, inViewBuns] = useInView({ threshold: 0 });
  const [mainsRef, inViewFilling] = useInView({ threshold: 0 });
  const [saucesRef, inViewSauces] = useInView({ threshold: 0 });

  useEffect(() => {
    if (inViewBuns) {
      setCurrentTab('bun');
    } else if (inViewSauces) {
      setCurrentTab('sauce');
    } else if (inViewFilling) {
      setCurrentTab('main');
    }
  }, [inViewBuns, inViewFilling, inViewSauces]);

  const onTabClick = (tab: string): void => {
    setCurrentTab(tab as TTabMode);

    if (tab === 'bun') {
      titleBunRef.current?.scrollIntoView({
        behavior: 'smooth',
      });
    }

    if (tab === 'main') {
      titleMainRef.current?.scrollIntoView({
        behavior: 'smooth',
      });
    }

    if (tab === 'sauce') {
      titleSaucesRef.current?.scrollIntoView({
        behavior: 'smooth',
      });
    }
  };

  const buns = useMemo(
    () => ingredients.filter((ingredient) => ingredient.type === 'bun'),
    [ingredients]
  );

  const mains = useMemo(
    () => ingredients.filter((ingredient) => ingredient.type === 'main'),
    [ingredients]
  );

  const sauces = useMemo(
    () => ingredients.filter((ingredient) => ingredient.type === 'sauce'),
    [ingredients]
  );

  const handleRetry = (): void => {
    void dispatch(fetchIngredients());
  };

  if (ingredientsStatus === 'idle' || ingredientsStatus === 'loading') {
    return <Preloader />;
  }

  if (ingredientsStatus === 'failed') {
    return (
      <section>
        <p className="text text_type_main-default mb-4">{ingredientsError}</p>

        <button type="button" onClick={handleRetry}>
          Повторить запрос
        </button>
      </section>
    );
  }

  return (
    <BurgerIngredientsUI
      currentTab={currentTab}
      buns={buns}
      mains={mains}
      sauces={sauces}
      titleBunRef={titleBunRef}
      titleMainRef={titleMainRef}
      titleSaucesRef={titleSaucesRef}
      bunsRef={bunsRef}
      mainsRef={mainsRef}
      saucesRef={saucesRef}
      onTabClick={onTabClick}
    />
  );
};
