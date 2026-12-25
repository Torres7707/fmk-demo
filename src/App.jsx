import React, { useState } from 'react';
import { Provider } from 'react-redux';
import { HashRouter, Redirect, Route, Switch } from 'react-router-dom';
import TicketListPage from './pages/tickets/TicketListPage';
import TicketDetailModal from './pages/tickets/TicketDetailModal';
import { getCurrentUser, loginAsDemoRole } from './auth/session';
import { createTicketStore } from './store/tickets';

const store = createTicketStore();

function LoginView(props) {
  const handleLogin = (role) => {
    loginAsDemoRole(role);
    props.onRoleChange();
  };

  return (
    <div className="login-view">
      <h2>Demo Sign In</h2>
      <p>Choose a demo role to continue to the Ticket Desk.</p>
      <button type="button" onClick={() => handleLogin('admin')}>Login as Admin</button>
      <button type="button" onClick={() => handleLogin('agent')}>Login as Agent</button>
      <button type="button" onClick={() => handleLogin('viewer')}>Login as Viewer</button>
    </div>
  );
}

export default function App() {
  const [currentUser, setCurrentUser] = useState(() => getCurrentUser());

  const refreshUser = () => setCurrentUser(getCurrentUser());

  const handleRoleSwitch = (event) => {
    loginAsDemoRole(event.target.value);
    refreshUser();
  };

  return (
    <Provider store={store}>
      <HashRouter>
        <div className="app-shell">
          <nav className="top-nav">
            <span className="brand">Ticket Desk</span>
            <label>
              Role:
              <select value={currentUser ? currentUser.role : 'viewer'} onChange={handleRoleSwitch}>
                <option value="admin">Admin</option>
                <option value="agent">Agent</option>
                <option value="viewer">Viewer</option>
              </select>
            </label>
          </nav>
          <main className="app-main">
            <Switch>
              <Route exact path="/login" render={() => <LoginView onRoleChange={refreshUser} />} />
              <Route
                exact
                path="/tickets"
                render={() => (
                  <TicketListPage
                    currentUser={currentUser}
                    onOpenTicket={(id) => {
                      window.location.hash = `#/tickets/${id}`;
                    }}
                  />
                )}
              />
              <Route
                exact
                path="/tickets/:id"
                render={({ match }) => (
                  <div className="ticket-route-detail">
                    <a href="#/tickets">← Back to tickets</a>
                    <TicketDetailModal
                      ticketId={match.params.id}
                      currentUser={currentUser}
                    />
                  </div>
                )}
              />
              <Redirect to="/tickets" />
            </Switch>
          </main>
        </div>
      </HashRouter>
    </Provider>
  );
}
