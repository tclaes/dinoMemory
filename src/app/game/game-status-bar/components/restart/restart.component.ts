import {Component, inject} from '@angular/core';
import {GlobalService} from '../../../global/services/global.service';
import {ButtonComponent} from '../../../../ui/button/button.component';

@Component({
  selector: 'app-restart',
  imports: [ButtonComponent],
  templateUrl: './restart.component.html',
})
export class RestartComponent {
  globalService = inject(GlobalService);

  restart() {
    this.globalService.stopGame()
  }

}
