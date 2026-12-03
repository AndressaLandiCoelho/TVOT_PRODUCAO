export interface ExternalIdentity {
  email: string;
}

/** Boundary for validating an identity token issued by an external identity provider. */
export abstract class ExternalIdentityProvider {
  abstract authenticate(accessToken: string): Promise<ExternalIdentity>;
}
