import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { MapDashboard } from './components/MapDashboard/MapDashboard';
import { ReportBuilder } from './components/ReportBuilder/ReportBuilder';
import { IndividualTreeReport } from './components/Reports/IndividualTreeReport';
import { CombinedSiteReport } from './components/Reports/CombinedSiteReport';

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          <Route path="/" element={<MapDashboard />} />
          <Route path="/reports" element={<ReportBuilder />} />
          <Route path="/tree/:primaryId" element={<IndividualTreeReport />} />
          <Route path="/site/:siteId/combined-report" element={<CombinedSiteReport />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;