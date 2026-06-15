export const getApps =
  async () => {
    const res = await fetch(
      "/api/apps"
    );

    return res.json();
  };

export const getGraph =
  async (
    appId: string
  ) => {
    const res = await fetch(
      `/api/apps/${appId}/graph`
    );

    return res.json();
  };