import { test } from '@common/tests/e2e/fixtures';
import { testLazyContext7Widget } from '@common/tests/e2e/LazyWidget';

test.use({ baseURL: 'http://127.0.0.1:5178' });
testLazyContext7Widget('/');
