export const ROLE_HOME = {
  CUSTOMER: '/menyu',
  WAITER: '/afitsant',
  CHEF: '/oshxona',
  MANAGER: '/menejer',
  DIRECTOR: '/direktor',
};
export const roleHome = (role) => ROLE_HOME[role] ?? '/';
