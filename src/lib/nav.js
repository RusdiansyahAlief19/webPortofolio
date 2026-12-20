import { burst } from './channels';
import { scrollToTarget } from './motion';

// Jump to a channel (section id) or anything inside one, with a burst of static.
export function goToChannel(id) {
  burst(1);
  scrollToTarget(`#${id}`, { duration: 1.1 });
}
