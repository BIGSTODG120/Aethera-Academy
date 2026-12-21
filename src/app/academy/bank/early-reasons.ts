// Short explanations for concrete early-grade examples. Keep the stated job
// in view: one material can have several different useful properties.
export function earlyReason(subject: string, family: string, prompt: string, answer: string): string | undefined {
  if (subject === 'engineering' && ['k2-material', 'k2-material-fit'].includes(family)) {
    if (/pot/.test(prompt)) return 'A cooking pot must hold its shape when heated. Suitable metal can do that and carry heat to the food; paper, wool, and foam cannot do this job safely.'
    if (/hammer handle/.test(prompt)) return 'A handle must be firm enough to hold and withstand repeated use. Suitable wood does this without breaking like glass or melting like ice.'
    if (/pages/.test(prompt)) return 'Paper can form thin sheets that bend and hold printed words. Those properties make it useful for turning the pages of a book.'
    if (/mirror/.test(prompt)) return 'An ordinary mirror has smooth glass with a reflective coating behind it. The coating reflects the image; plain clear glass alone is mainly transparent.'
    if (/window/.test(prompt)) return 'Clear glass lets light pass through while keeping a firm shape. You can see through the window; an opaque material would block that view.'
    if (/tire/.test(prompt)) return 'Suitable rubber bends and grips the road. A tire needs those properties as well as a strong design; hard glass would be brittle and slippery.'
    if (/winter hat/.test(prompt)) return 'Wool fibers hold pockets of air that slow heat loss. That helps a winter hat keep your head warm; the hat does not make its own heat.'
    if (/toothbrush/.test(prompt)) return 'Suitable plastic can hold its shape in a handle and form flexible bristles. It also stands up to water during ordinary use.'
    if (/boat/.test(prompt)) return 'Many kinds of dry wood are less dense than water, so a small solid wooden toy can float. Floating depends on material and shape, not simply on being light.'
    if (/rain|keeps rain out/.test(prompt)) return 'A continuous plastic layer keeps rain from soaking through. Open holes or gaps can still let water in, so the design matters too.'
    if (/bends/.test(prompt)) return 'Rubber can bend and spring back. Glass is much more likely to break than bend in ordinary use.'
    if (/bridge/.test(prompt)) return 'Suitable steel can carry large forces without breaking. A bridge also needs a strong shape and sound connections; the material alone is not enough.'
  }
  if (subject === 'engineering' && family === 'k2-push-pull') {
    if (/empty box/.test(prompt)) return 'For the same kind of box on the same floor, the empty one has less mass and usually less friction to overcome. It takes less force to start it moving.'
    if (/wheels/i.test(answer)) return 'Wheels let the load roll instead of scraping across the ground. The handle gives you a place to pull; wheels do not remove the need for a safe, manageable load.'
    if (/rug|surface/.test(prompt)) return 'The rug rubs against the moving wheels and slows the car. With the same starting push, an ordinary smooth floor usually resists its motion less than a thick rug, grass, or sand.'
    if (/ball roll farther/.test(prompt)) return 'With the same ball and surface, a harder push starts the ball moving faster. It usually travels farther before friction brings it to a stop.'
    if (/lift/.test(prompt)) return 'A heavier bag has a greater downward weight. Lifting it at the same steady speed needs more upward force than lifting a lighter bag.'
    if (/uphill/.test(prompt)) return 'Moving uphill raises the car against gravity. You need an uphill force as well as the force needed to overcome friction.'
    if (/door/.test(prompt)) return 'A hinged door turns about its hinges when pushed on the opening side. A locked door or a door against its stop will not simply swing open.'
  }
  if (subject === 'engineering' && family === 'k2-shape') {
    if (/triangle/i.test(answer)) return 'A triangle has three straight sides and three corners. Count each side once around its outline to check.'
    if (/square/i.test(answer)) return 'A square has four equal sides and four right-angle corners. A rectangle need not have all four sides equal.'
    if (/circle/i.test(answer)) return 'A circle has a curved edge without corners. A round wheel or disk can turn smoothly along that edge, unlike the corners of a square.'
  }
  if (subject === 'engineering' && family === 'k2-build-word') {
    if (/axle/i.test(answer)) return 'An axle is the shaft through the middle of a wheel. It supports the wheel and lets the wheel turn about that line, or turn together with the shaft.'
    if (/triangle/i.test(answer)) return 'A triangle with fixed side lengths keeps its shape without a fourth side sliding sideways. Builders use that stable shape in roof frames, with sound joints and materials.'
    if (/wide base/i.test(answer)) return 'A wide base gives the tower a larger support area. It is harder to tip when the weight stays above that area; a very tall or badly loaded tower can still fall.'
    if (/wheelbarrow/i.test(answer)) return 'A wheelbarrow combines a wheel with lifting handles. These parts help a person move a load; they do not make the load disappear.'
    if (/design/i.test(answer)) return 'A design describes what you plan to build and how the parts fit. It helps you choose materials and compare the finished model with the plan.'
  }
  if (subject === 'social' && family === 'k2x-friend') {
    if (/turns/.test(answer)) return 'Taking turns gives each friend a chance to use the swing. Agree who goes first and how to share the time, instead of letting one person keep it.'
    if (/sorry/.test(answer)) return 'Saying sorry recognizes that someone was hurt. Check how your friend is feeling and offer a practical way to help; an accident still deserves care.'
    return 'Congratulating a friend recognizes their effort or success. You can be glad for someone else even when you did not win.'
  }
  if (subject === 'science' && family === 'k2-melt-freeze') {
    if (/puddle/.test(prompt)) return 'Liquid water can change into water vapor in the air. This is evaporation; a warm day often makes it happen faster. The water has changed form, not stopped existing.'
    if (/freezer/.test(prompt)) return 'A working freezer removes heat from the water. When it gets cold enough, liquid water freezes into solid ice.'
    if (/chocolate/.test(prompt)) return 'Heat passes from your warm hand into the chocolate. When the chocolate gets warm enough, it softens and melts from solid to liquid.'
    return 'Ice is solid water. Adding enough heat melts it into liquid water; it is still the same substance in a different state.'
  }
  if (subject === 'science' && family === 'k2-sky') {
    if (/moon/i.test(answer)) return 'The Moon does not make its own visible light. We see sunlight reflected from its surface; the Moon can sometimes be visible during the day too.'
    if (/sun/i.test(answer)) return 'The Sun produces light. When our part of Earth faces toward it, that sunlight makes daytime bright.'
  }
  if (subject === 'social' && ['k2-map','k2-land-water'].includes(family)) {
    if (/compass/i.test(answer)) return 'A magnetic compass helps you find north. Once north is known, you can work out south, east, and west; a map’s compass rose shows directions on its page.'
    if (/mountain/i.test(answer)) return 'A mountain is land that rises above the area around it. A river or ocean is water, so it belongs to a different group.'
    if (/river/i.test(answer)) return 'A river is flowing water in a channel. On a map, use the label and key to identify it rather than relying only on color.'
    if (/ocean/i.test(answer)) return 'An ocean is a very large body of salt water. A mountain is land, while a pond is a much smaller body of water.'
    if (/pond/i.test(answer)) return 'An ordinary pond covers much less space than an ocean. Both contain water, but their sizes are very different.'
    if (answer === 'A map') return 'A map represents places and their positions from above. It can show where land and water are, using labels and a key to explain the marks.'
  }
  return undefined
}
