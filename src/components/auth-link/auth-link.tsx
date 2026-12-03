import { Link, useLocation } from 'react-router-dom';

import type { LinkProps } from 'react-router-dom';

export const AuthLink = (props: Omit<LinkProps, 'state'>): React.JSX.Element => {
  const location = useLocation();
  const locationState: unknown = location.state;

  return <Link {...props} state={locationState} />;
};
