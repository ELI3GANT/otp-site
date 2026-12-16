const profiles={
 GRAINWORK:[['Opening','A piece worth getting close to.','Lead with the object and show why the joinery matters.'],['Finishes','Let the grain do the talking.','Compare finishes in the same light, so the material rather than the camera tells the story.'],['Specifications','The details that make it fit.','Give visitors dimensions, finish notes and a clear way to ask about a particular configuration.']],
 FieldFlow:[['Overview','See the work that needs attention.','Lead with a clear picture of the queue and what changed today.'],['Workflow','From incoming to assigned.','Show how a request moves through review, assignment and status updates.'],['Request a demo','Make the next move obvious.','Let visitors see what a pilot would cover before asking them to get in touch.']],
 NOCTILUCA:[['Campaign','The tide leaves a trace.','Open with the product in its own atmosphere and direct the reveal through motion.'],['Scent notes','Make the invisible tangible.','Use separate visual treatments for the opening, heart and drydown.'],['Film','Let the product have its moment.','Provide the full cut with on-demand playback and a path back to the fragrance.']],
 OUTSOLE:[['Collection','Built from the ground up.','Lead with the product and a view that makes its silhouette clear.'],['Materials','Take the construction apart.','Give each layer its own view and explain what changes across finishes.'],['Fit','Help visitors find their size.','Show fit guidance and the key decisions before they request a product or ask a question.']],
 APEX:[['Showroom','Start close. Reveal the whole car.','Use the bodywork and lighting as the introduction, then hand control to the visitor.'],['Configure','Make it yours.','Let visitors compare paint, trim and lighting without leaving the showroom.'],['Engineering','Show what makes it different.','Turn the material and component details into an explorable story.']],
 'Contour House':[['Studio','Give the site a point of view.','Introduce the practice with one deliberate arrival and a project of its own.'],['Plans','Let people understand the space.','Show how different floor plans solve different priorities.'],['Project brief','Start with the conditions.','Ask about the site, desired spaces and the decisions that shape the project.']]
};
export function workbenchPages(brief, direction){
 const matched=profiles[direction.reference.title]||profiles[brief.capabilityMatches?.[0]?.title];
 if(matched)return matched;
 const names=brief.pages?.length?brief.pages:['Overview','Work','Contact'];
 return names.map((name,i)=>[name,i===0?direction.headline:i===1?'Show what visitors can actually do.':'Give them a clear next step.',i===0?direction.description:i===1?'Show the most relevant interactions, materials or proof for this brief.':'Suggested visitor action: '+brief.goal+'.']);
}
export function workbenchArtwork(world){return world?'world/'+world.art:'';}
