import GraphCanvas from "../ui/graphCanvas";
import LeftRail from "../layout/railtrail";
import { TopBar } from "../layout/topbar";
import { RightPanel } from "../layout/rightpanel";


const Dashboard = () => {
  return  <div className="h-screen flex flex-col">
    <TopBar />

    <div className="flex flex-1">
      <LeftRail />

      <GraphCanvas />

      <RightPanel />
    </div>
  </div>;
};

export default Dashboard;
