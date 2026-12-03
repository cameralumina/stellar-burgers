import {
  BurgerIcon,
  ListIcon,
  ProfileIcon,
  Logo,
} from '@krgaa/react-developer-burger-ui-components';
import { clsx } from 'clsx';
import { Link, NavLink, useMatch } from 'react-router-dom';

import type { TAppHeaderUIProps } from './type';

import styles from './app-header.module.css';

const getLinkClassName = (isActive: boolean): string =>
  clsx(styles.link, {
    [styles.link_active]: isActive,
  });

export const AppHeaderUI = ({ userName }: TAppHeaderUIProps): React.JSX.Element => {
  const isIngredientDetailsPage = useMatch('/ingredients/:id') !== null;

  return (
    <header className={styles.header}>
      <nav className={clsx(styles.menu, 'p-4')}>
        <div className={styles.menu_part_left}>
          <NavLink
            to="/"
            end
            className={({ isActive }): string =>
              getLinkClassName(isActive || isIngredientDetailsPage)
            }
          >
            {({ isActive }): React.JSX.Element => (
              <>
                <BurgerIcon
                  type={isActive || isIngredientDetailsPage ? 'primary' : 'secondary'}
                />
                <p className="text text_type_main-default ml-2 mr-10">Конструктор</p>
              </>
            )}
          </NavLink>

          <NavLink
            to="/feed"
            className={({ isActive }): string => getLinkClassName(isActive)}
          >
            {({ isActive }): React.JSX.Element => (
              <>
                <ListIcon type={isActive ? 'primary' : 'secondary'} />
                <p className="text text_type_main-default ml-2">Лента заказов</p>
              </>
            )}
          </NavLink>
        </div>

        <Link to="/" className={styles.logo} aria-label="На главную">
          <Logo className="" />
        </Link>

        <div className={styles.link_position_last}>
          <NavLink
            to="/profile"
            className={({ isActive }): string => getLinkClassName(isActive)}
          >
            {({ isActive }): React.JSX.Element => (
              <>
                <ProfileIcon type={isActive ? 'primary' : 'secondary'} />
                <p className="text text_type_main-default ml-2">
                  {userName ?? 'Личный кабинет'}
                </p>
              </>
            )}
          </NavLink>
        </div>
      </nav>
    </header>
  );
};
