export const applyTheme = (dark: boolean) => {
  document.documentElement.classList.toggle('dark', dark);
  const favicon = document.getElementById('app-favicon') as HTMLLinkElement | null;
  if (favicon) favicon.href = dark ? '/favicon-dark.svg' : '/favicon-light.svg';
};
