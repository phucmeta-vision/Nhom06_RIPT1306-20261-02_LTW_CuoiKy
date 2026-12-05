import { render, screen } from '@testing-library/react';
import Alert from './Alert';

test('hiển thị thông báo lỗi', () => {
  render(<Alert type="error" message="Sai mật khẩu" />);
  expect(screen.getByRole('alert')).toHaveTextContent('Sai mật khẩu');
});

test('không render khi không có message', () => {
  const { container } = render(<Alert message="" />);
  expect(container).toBeEmptyDOMElement();
});