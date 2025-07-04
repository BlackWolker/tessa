import React from 'react';
import { Row, Col } from 'react-bootstrap';
import { Navigate } from 'react-router';

import { LoginForm, TotpForm } from './Auth';

function LoginLayout(props) {
  return (
    <Row>
      <Col>
        <LoginForm login={props.login} />
      </Col>
    </Row>
  );
}

function TotpLayout(props) {
  return (
    <Row>
      <Col>
        <TotpForm totpSuccessful={props.totpSuccessful} />
      </Col>
    </Row>
  );
}

export { LoginLayout, TotpLayout };
