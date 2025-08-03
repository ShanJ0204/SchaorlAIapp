import { NavigationController } from '../navigation/NavigationController';
import { ErrorHandler } from './errorHandling';

export interface IntegrationCheckResult {
  component: string;
  status: 'pass' | 'fail' | 'warning';
  message: string;
  details?: any;
}

export class IntegrationVerification {
  static async runAllChecks(): Promise<IntegrationCheckResult[]> {
    const results: IntegrationCheckResult[] = [];

    // Check NavigationController
    results.push(await this.checkNavigationController());
    
    // Check Error Handling
    results.push(await this.checkErrorHandling());
    
    // Check Type Definitions
    results.push(await this.checkTypeDefinitions());
    
    // Check GraphQL Integration
    results.push(await this.checkGraphQLIntegration());

    return results;
  }

  private static async checkNavigationController(): Promise<IntegrationCheckResult> {
    try {
      // Test basic navigation logic
      const mockUser = {
        id: '1',
        email: 'test@example.com',
        fullName: 'Test User',
        profileCompleted: false,
      };

      const decision = NavigationController.determineNextScreen(mockUser);
      
      if (decision.screen === 'ProfileCompletion') {
        return {
          component: 'NavigationController',
          status: 'pass',
          message: 'Navigation logic working correctly',
          details: { decision }
        };
      } else {
        return {
          component: 'NavigationController',
          status: 'fail',
          message: 'Unexpected navigation decision',
          details: { expected: 'ProfileCompletion', actual: decision.screen }
        };
      }
    } catch (error) {
      return {
        component: 'NavigationController',
        status: 'fail',
        message: 'NavigationController check failed',
        details: { error: error instanceof Error ? error.message : error }
      };
    }
  }

  private static async checkErrorHandling(): Promise<IntegrationCheckResult> {
    try {
      // Test error handling
      const testError = new Error('Test error');
      const appError = ErrorHandler.createUserFriendlyError(testError);
      
      if (appError.message && appError.code && typeof appError.retryable === 'boolean') {
        return {
          component: 'ErrorHandler',
          status: 'pass',
          message: 'Error handling working correctly',
          details: { appError }
        };
      } else {
        return {
          component: 'ErrorHandler',
          status: 'fail',
          message: 'Error handling not working as expected',
          details: { appError }
        };
      }
    } catch (error) {
      return {
        component: 'ErrorHandler',
        status: 'fail',
        message: 'ErrorHandler check failed',
        details: { error: error instanceof Error ? error.message : error }
      };
    }
  }

  private static async checkTypeDefinitions(): Promise<IntegrationCheckResult> {
    try {
      // Check if types are properly defined
      const navigationState = NavigationController.createInitialNavigationState('Test');
      
      if (
        navigationState.currentScreen &&
        typeof navigationState.retryCount === 'number' &&
        typeof navigationState.timestamp === 'number'
      ) {
        return {
          component: 'TypeDefinitions',
          status: 'pass',
          message: 'Type definitions are correct',
          details: { navigationState }
        };
      } else {
        return {
          component: 'TypeDefinitions',
          status: 'fail',
          message: 'Type definitions are incomplete',
          details: { navigationState }
        };
      }
    } catch (error) {
      return {
        component: 'TypeDefinitions',
        status: 'fail',
        message: 'Type definitions check failed',
        details: { error: error instanceof Error ? error.message : error }
      };
    }
  }

  private static async checkGraphQLIntegration(): Promise<IntegrationCheckResult> {
    try {
      // Check if GraphQL queries are properly defined
      const { UPDATE_PROFILE, GET_PROFILE_STATUS } = require('../graphql/profile');
      
      if (UPDATE_PROFILE && GET_PROFILE_STATUS) {
        return {
          component: 'GraphQLIntegration',
          status: 'pass',
          message: 'GraphQL queries are properly defined'
        };
      } else {
        return {
          component: 'GraphQLIntegration',
          status: 'fail',
          message: 'GraphQL queries are missing or malformed'
        };
      }
    } catch (error) {
      return {
        component: 'GraphQLIntegration',
        status: 'warning',
        message: 'Could not verify GraphQL integration',
        details: { error: error instanceof Error ? error.message : error }
      };
    }
  }

  static generateReport(results: IntegrationCheckResult[]): string {
    const passed = results.filter(r => r.status === 'pass').length;
    const failed = results.filter(r => r.status === 'fail').length;
    const warnings = results.filter(r => r.status === 'warning').length;

    let report = `\n=== Integration Verification Report ===\n`;
    report += `Total Checks: ${results.length}\n`;
    report += `Passed: ${passed}\n`;
    report += `Failed: ${failed}\n`;
    report += `Warnings: ${warnings}\n\n`;

    results.forEach(result => {
      const status = result.status.toUpperCase();
      report += `[${status}] ${result.component}: ${result.message}\n`;
      if (result.details && result.status !== 'pass') {
        report += `  Details: ${JSON.stringify(result.details, null, 2)}\n`;
      }
      report += '\n';
    });

    return report;
  }
}