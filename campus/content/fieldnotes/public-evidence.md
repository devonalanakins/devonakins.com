**Devon Alan Akins**

## Start with a concrete claim

Take the claim that a podcast page is available. In the source tree, look for how the build chooses its public routes and how the Worker serves them. A route template proves there is code to render a page. Build it with the release configuration and check the generated response before making a claim about the running service.

## Read what the check measures

A green HTTP check establishes that a request returned the expected status. An accessibility scan can catch a subset of markup and contrast failures. A keyboard walkthrough tests whether a person can actually reach and use the controls. Record the commit, configuration, and scenario so someone else can reproduce the result.

## Verify the deployed version

The deployment has its own evidence: the release identifier supplied by the public Worker, the route response, and behavior in the actual browser. Compare the reported commit with the reviewed release, then try the public task again. A pull request timestamp records a GitHub event. It answers a different question from whether the feature is live.

[Try the reading exercise](/evidence/) · [Inspect the original site repository](https://github.com/devonalanakins/devonakins.com)
