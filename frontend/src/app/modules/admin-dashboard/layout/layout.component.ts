
import {
  Component,
  HostListener,
  OnInit
} from '@angular/core';

import { Router } from '@angular/router';

import { NotificationService } from 'src/app/core/services/notification.service';

import { PageLoaderService } from 'src/app/core/services/page-loader.service';

@Component({
  selector: 'app-layout',
  templateUrl: './layout.component.html',
  styleUrls: ['./layout.component.css']
})

export class LayoutComponent implements OnInit {

  currentUser: any;

  greeting: string = '';

  todayDate: string = '';

  notifications: any[] = [];

  notificationCount: number = 0;

  showNotifications: boolean = false;

  sidebarOpen: boolean = false;

  isMobile: boolean = window.innerWidth <= 992;

  constructor(
    private router: Router,
    private notificationService: NotificationService,
    private pageLoader: PageLoaderService
  ) { }

  ngOnInit(): void {

    this.loadCurrentUser();

    this.setGreeting();

    this.setCurrentDate();

    this.loadNotifications();

  }

  // SIDEBAR TOGGLE

  toggleSidebar(): void {

    if (!this.isMobile) {
      return;
    }

    this.sidebarOpen = !this.sidebarOpen;

  }

  // CLOSE SIDEBAR

  closeSidebar(): void {

    this.sidebarOpen = false;

  }

  // WINDOW RESIZE

  @HostListener('window:resize')

  onResize(): void {

    this.isMobile = window.innerWidth <= 992;

    if (!this.isMobile) {

      this.sidebarOpen = false;

    }

  }

  // LOAD CURRENT USER

  loadCurrentUser(): void {

    this.currentUser = JSON.parse(
      sessionStorage.getItem('currentUser') || '{}'
    );

  }

  // SET GREETING

  setGreeting(): void {

    const hour = new Date().getHours();

    if (hour < 12) {

      this.greeting = 'Good Morning';

    }
    else if (hour < 17) {

      this.greeting = 'Good Afternoon';

    }
    else {

      this.greeting = 'Good Evening';

    }

  }

  // SET CURRENT DATE

  setCurrentDate(): void {

    this.todayDate = new Date().toLocaleDateString(
      'en-IN',
      {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      }
    );

  }

  // LOAD NOTIFICATIONS

  loadNotifications(): void {

    this.notificationService.getAdminNotifications()

      .subscribe({

        next: (response: any) => {

          this.notifications = response.notifications || [];

          this.notificationCount =
            this.notifications.filter(
              (n: any) =>
                !n.readBy?.includes(this.currentUser?._id)
            ).length;

        },

        error: (err) => {

          console.log(err);

        }

      });

  }

  // TOGGLE NOTIFICATIONS

  toggleNotifications(): void {

    this.showNotifications = !this.showNotifications;

  }

  // MARK ALL READ

  markAllRead(): void {

    this.notifications.forEach((notification: any) => {

      if (
        !notification.readBy?.includes(this.currentUser?._id)
      ) {

        this.notificationService
          .markAsRead(notification._id)
          .subscribe();

        notification.readBy =
          notification.readBy || [];

        notification.readBy.push(this.currentUser._id);

      }

    });

    this.notificationCount = 0;

  }

  // OPEN RESIDENT PAGE

  openResidentsPage(notification: any): void {

    this.notificationService
      .markAsRead(notification._id)
      .subscribe();

    this.closeSidebar();

    this.router.navigate(['/admin-dashboard/residents']);

  }

  // NAVIGATION

  navigateTo(
    route: string,
    title: string,
    subtitle: string,
    icon: string
  ): void {

    this.closeSidebar();

    this.pageLoader.show(
      title,
      subtitle,
      icon
    );

    setTimeout(() => {

      this.router.navigate([route]);

      this.pageLoader.hide();

    }, 700);

  }

  // LOGOUT

  logout(): void {

    this.sidebarOpen = false;

    sessionStorage.clear();

    this.router.navigate(
      ['/logout'],
      {
        queryParams: {
          role: 'admin'
        }
      }
    );

  }

}
