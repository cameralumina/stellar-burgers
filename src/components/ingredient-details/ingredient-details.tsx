import {
  selectIngredients,
  selectIngredientsError,
  selectIngredientsStatus,
} from '@selectors/ingredientsSelectors';
import { IngredientDetailsUI, Preloader } from '@ui';
import { useParams } from 'react-router-dom';

import { useSelector } from '@services/store';

export const IngredientDetails = (): React.JSX.Element => {
  const { id } = useParams<{ id: string }>();

  const ingredients = useSelector(selectIngredients);
  const ingredientsStatus = useSelector(selectIngredientsStatus);
  const ingredientsError = useSelector(selectIngredientsError);

  const ingredientData = ingredients.find((ingredient) => ingredient._id === id);

  if (ingredientsStatus === 'idle' || ingredientsStatus === 'loading') {
    return <Preloader />;
  }

  if (ingredientsStatus === 'failed') {
    return <p className="text text_type_main-default">{ingredientsError}</p>;
  }

  if (!ingredientData) {
    return <p className="text text_type_main-medium">Ингредиент не найден</p>;
  }

  return <IngredientDetailsUI ingredientData={ingredientData} />;
};
